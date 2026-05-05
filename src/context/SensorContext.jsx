/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from 'react';

const SensorContext = createContext(null);

const SENSORS_STORAGE_KEY = 'agri-dashboard-sensors-v1';

const INITIAL_SENSORS = {
  1: { id: 1, name: 'Area 1 – Spinach Garden', moisture: 42, watering: false, lastUpdated: new Date().toISOString() },
  2: { id: 2, name: 'Area 2 – Tomato Section', moisture: 58, watering: false, lastUpdated: new Date().toISOString() },
  3: { id: 3, name: 'North Sector – Herb Beds', moisture: 71, watering: false, lastUpdated: new Date().toISOString() },
  4: { id: 4, name: 'Area 4 – Root Vegetables', moisture: 35, watering: false, lastUpdated: new Date().toISOString() },
};

export function SensorProvider({ children }) {
  const [sensors, setSensors] = useState(() => {
    try {
      const raw = localStorage.getItem(SENSORS_STORAGE_KEY);
      if (!raw) return INITIAL_SENSORS;
      const parsed = JSON.parse(raw);
      // normalize keys to numbers
      return Object.keys(parsed).reduce((acc, k) => {
        acc[Number(k)] = parsed[k];
        return acc;
      }, {});
    } catch {
      return INITIAL_SENSORS;
    }
  });

  // Periodically update sensor moisture: increase when watering, decrease when idle
  useEffect(() => {
    const id = setInterval(() => {
      setSensors(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(key => {
          const k = Number(key);
          const s = { ...next[k] };
          if (s.watering) {
            s.moisture = Math.min(100, s.moisture + 2.5); // absorb faster when watering
          } else {
            s.moisture = Math.max(0, s.moisture - 0.3); // slow evaporation
          }
          s.lastUpdated = new Date().toISOString();
          next[k] = s;
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SENSORS_STORAGE_KEY, JSON.stringify(sensors));
    } catch {
      // Ignore localStorage write errors.
    }
  }, [sensors]);

  const startWatering = (areaId) => {
    setSensors(prev => ({ ...prev, [areaId]: { ...prev[areaId], watering: true, lastUpdated: new Date().toISOString() } }));
  };

  const stopWatering = (areaId) => {
    setSensors(prev => ({ ...prev, [areaId]: { ...prev[areaId], watering: false, lastUpdated: new Date().toISOString() } }));
  };

  const setMoisture = (areaId, value) => {
    setSensors(prev => ({ ...prev, [areaId]: { ...prev[areaId], moisture: Math.max(0, Math.min(100, value)), lastUpdated: new Date().toISOString() } }));
  };

  return (
    <SensorContext.Provider value={{ sensors, startWatering, stopWatering, setMoisture }}>
      {children}
    </SensorContext.Provider>
  );
}

export function useSensors() {
  const ctx = useContext(SensorContext);
  if (!ctx) throw new Error('useSensors must be used within SensorProvider');
  return ctx;
}
