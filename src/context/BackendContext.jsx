/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import { createSocket } from '../services/socket';

const BackendContext = createContext(null);

const PREDICTION_ZONES = ['zone1', 'zone2'];
const PREDICTIONS_POLL_MS = 60_000;

export function BackendProvider({ children }) {
  const [zones, setZones] = useState([]); // sensor zones (array of zone-state dicts)
  const [deviceStatuses, setDeviceStatuses] = useState([]); // array of zone device status dicts
  const [logs, setLogs] = useState([]); // array of recent log events
  const [irrigationZones, setIrrigationZones] = useState([]); // array of irrigation zones
  const [alerts, setAlerts] = useState([]); // array of alerts (rule-based + anomalies)
  const [networkStates, setNetworkStates] = useState([]); // array of zone network signal state dicts
  const [connected, setConnected] = useState(false);
  // predictionsByZone[zone] = { yield, growth_stage, irrigation, water_stress, moisture_forecast, anomalies }
  const [predictionsByZone, setPredictionsByZone] = useState({});
  const [predictionsError, setPredictionsError] = useState(null);
  const socketRef = useRef(null);

  const refreshSensors = async () => {
    const data = await api.getSensors();
    setZones(Array.isArray(data?.zones) ? data.zones : []);
  };

  const refreshIrrigation = async () => {
    const data = await api.getIrrigationZones();
    setIrrigationZones(Array.isArray(data?.zones) ? data.zones : []);
  };

  const refreshDevices = async () => {
    const data = await api.getDevices();
    setDeviceStatuses(Array.isArray(data?.devices) ? data.devices : []);
  };

  const refreshLogs = async () => {
    const data = await api.getLogs({ limit: 100 });
    setLogs(Array.isArray(data?.events) ? data.events : []);
  };

  const refreshAlerts = async () => {
    const data = await api.getAlerts();
    setAlerts(Array.isArray(data?.alerts) ? data.alerts : []);
  };

  const refreshPredictions = async () => {
    try {
      const results = await Promise.all(
        PREDICTION_ZONES.map(z => api.getPredictionsSnapshot(z).catch(err => ({ __error: err })))
      );
      const next = {};
      let firstErr = null;
      results.forEach((res, idx) => {
        const z = PREDICTION_ZONES[idx];
        if (res && !res.__error) next[z] = res;
        else if (!firstErr && res?.__error) firstErr = res.__error;
      });
      setPredictionsByZone(next);
      setPredictionsError(firstErr ? (firstErr?.message || 'failed') : null);
    } catch (err) {
      setPredictionsError(err?.message || 'failed');
    }
  };

  const triggerIrrigation = async ({ zoneId, action = 'TOGGLE', reason, duration }) => {
    const payload = await api.triggerIrrigation({ zone_id: zoneId, action, reason, duration });
    // optimistic update: server also emits irrigation:update
    const updated = payload?.zone;
    if (updated?.id != null) {
      setIrrigationZones(prev => prev.map(z => (z.id === updated.id ? updated : z)));
    }
    return payload;
  };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await Promise.all([
          refreshSensors(),
          refreshDevices(),
          refreshLogs(),
          refreshIrrigation(),
          refreshAlerts(),
          refreshPredictions(),
        ]);
      } catch {
        // ignore; UI can still render
      }
    })();

    // Poll predictions; the inference cron jobs write at most hourly, so 60s polling is plenty.
    const predictionsTimer = setInterval(() => {
      if (!cancelled) refreshPredictions();
    }, PREDICTIONS_POLL_MS);

    const socket = createSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      if (!cancelled) setConnected(true);
    });
    socket.on('disconnect', () => {
      if (!cancelled) setConnected(false);
    });

    socket.on('sensor:snapshot', (snapshot) => {
      if (cancelled) return;
      if (snapshot && typeof snapshot === 'object') {
        setZones(Object.values(snapshot));
      }
    });

    socket.on('sensor:update', (zone) => {
      if (cancelled) return;
      const zoneId = zone?.zone;
      if (!zoneId) return;
      setZones(prev => {
        const idx = prev.findIndex(z => z.zone === zoneId);
        if (idx === -1) return [zone, ...prev];
        const next = prev.slice();
        next[idx] = { ...next[idx], ...zone };
        return next;
      });
    });

    socket.on('device-status:snapshot', (snapshot) => {
      if (cancelled) return;
      if (Array.isArray(snapshot)) {
        setDeviceStatuses(snapshot);
        return;
      }
      if (snapshot && typeof snapshot === 'object') {
        setDeviceStatuses(Object.values(snapshot));
      }
    });

    socket.on('device-status:update', (status) => {
      if (cancelled) return;
      const zoneId = status?.zone;
      if (!zoneId) return;
      setDeviceStatuses(prev => {
        const idx = prev.findIndex(item => item.zone === zoneId);
        if (idx === -1) return [status, ...prev];
        const next = prev.slice();
        next[idx] = { ...next[idx], ...status };
        return next;
      });
    });

    socket.on('log:snapshot', (snapshot) => {
      if (cancelled) return;
      if (!Array.isArray(snapshot)) return;
      setLogs(snapshot);
    });

    socket.on('log:new', (event) => {
      if (cancelled) return;
      if (!event || typeof event !== 'object') return;
      setLogs(prev => [event, ...prev].slice(0, 100));
    });

    socket.on('alert:new', (alert) => {
      if (cancelled) return;
      if (!alert || typeof alert !== 'object') return;
      setAlerts(prev => [alert, ...prev]);
    });

    socket.on('irrigation:update', (payload) => {
      if (cancelled) return;
      const zone = payload?.zone;
      if (!zone?.id) return;
      setIrrigationZones(prev => {
        const idx = prev.findIndex(z => z.id === zone.id);
        if (idx === -1) return [zone, ...prev];
        const next = prev.slice();
        next[idx] = zone;
        return next;
      });
    });

    socket.on('network:snapshot', (snapshot) => {
      if (cancelled) return;
      if (snapshot && typeof snapshot === 'object') {
        setNetworkStates(Object.values(snapshot));
      }
    });

    socket.on('network:update', (state) => {
      if (cancelled) return;
      const zoneId = state?.zone;
      if (!zoneId) return;
      setNetworkStates(prev => {
        const idx = prev.findIndex(n => n.zone === zoneId);
        if (idx === -1) return [state, ...prev];
        const next = prev.slice();
        next[idx] = { ...next[idx], ...state };
        return next;
      });
    });

    return () => {
      cancelled = true;
      clearInterval(predictionsTimer);
      try {
        socket.removeAllListeners();
        socket.disconnect();
      } catch {
        // ignore
      }
    };
  }, []);

  const deviceStatusByZone = useMemo(
    () => Object.fromEntries(deviceStatuses.map(status => [status.zone, status])),
    [deviceStatuses]
  );

  const networkByZone = useMemo(
    () => Object.fromEntries(networkStates.map(n => [n.zone, n])),
    [networkStates]
  );

  const value = useMemo(() => ({
    zones,
    deviceStatuses,
    deviceStatusByZone,
    networkStates,
    networkByZone,
    logs,
    irrigationZones,
    alerts,
    connected,
    predictionsByZone,
    predictionsError,
    refreshSensors,
    refreshDevices,
    refreshLogs,
    refreshIrrigation,
    refreshAlerts,
    refreshPredictions,
    triggerIrrigation,
  }), [zones, deviceStatuses, deviceStatusByZone, networkStates, networkByZone, logs, irrigationZones, alerts, connected, predictionsByZone, predictionsError]);

  return <BackendContext.Provider value={value}>{children}</BackendContext.Provider>;
}

export function useBackend() {
  const ctx = useContext(BackendContext);
  if (!ctx) throw new Error('useBackend must be used within BackendProvider');
  return ctx;
}

