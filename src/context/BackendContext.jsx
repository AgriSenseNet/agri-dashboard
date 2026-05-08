import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import { createSocket } from '../services/socket';

const BackendContext = createContext(null);

export function BackendProvider({ children }) {
  const [zones, setZones] = useState([]); // sensor zones (array of zone-state dicts)
  const [irrigationZones, setIrrigationZones] = useState([]); // array of irrigation zones
  const [alerts, setAlerts] = useState([]); // array of alerts
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  const refreshSensors = async () => {
    const data = await api.getSensors();
    setZones(Array.isArray(data?.zones) ? data.zones : []);
  };

  const refreshIrrigation = async () => {
    const data = await api.getIrrigationZones();
    setIrrigationZones(Array.isArray(data?.zones) ? data.zones : []);
  };

  const refreshAlerts = async () => {
    const data = await api.getAlerts();
    setAlerts(Array.isArray(data?.alerts) ? data.alerts : []);
  };

  const triggerIrrigation = async ({ zoneId, action = 'TOGGLE', reason }) => {
    const payload = await api.triggerIrrigation({ zone_id: zoneId, action, reason });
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
        await Promise.all([refreshSensors(), refreshIrrigation(), refreshAlerts()]);
      } catch {
        // ignore; UI can still render
      }
    })();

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

    return () => {
      cancelled = true;
      try {
        socket.removeAllListeners();
        socket.disconnect();
      } catch {
        // ignore
      }
    };
  }, []);

  const value = useMemo(() => ({
    zones,
    irrigationZones,
    alerts,
    connected,
    refreshSensors,
    refreshIrrigation,
    refreshAlerts,
    triggerIrrigation,
  }), [zones, irrigationZones, alerts, connected]);

  return <BackendContext.Provider value={value}>{children}</BackendContext.Provider>;
}

export function useBackend() {
  const ctx = useContext(BackendContext);
  if (!ctx) throw new Error('useBackend must be used within BackendProvider');
  return ctx;
}

