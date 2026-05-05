export const IRRIGATION_SYNC_KEY = 'agri-dashboard-irrigation-sync-v1';
export const IRRIGATION_SYNC_EVENT = 'irrigation-sync-updated';

export const DEFAULT_IRRIGATION_AREAS = [
  { id: 1, name: 'Area 1 – Spinach Garden', status: 'idle', moisture: 42, duration: 15, lastWateredAt: '2026-05-01T12:45:00.000Z' },
  { id: 2, name: 'Area 2 – Tomato Section', status: 'idle', moisture: 58, duration: 20, lastWateredAt: '2026-05-01T09:45:00.000Z' },
  { id: 3, name: 'North Sector – Herb Beds', status: 'idle', moisture: 71, duration: 10, lastWateredAt: '2026-05-01T13:45:00.000Z' },
  { id: 4, name: 'Area 4 – Root Vegetables', status: 'idle', moisture: 35, duration: 25, lastWateredAt: '2026-05-01T06:45:00.000Z' },
];

export const DEFAULT_IRRIGATION_SCHEDULES = [
  { id: 1, time: '06:00', zones: 'All Zones', days: ['Mon', 'Wed', 'Fri'] },
];

export const DEFAULT_WATER_LOG = [
  { id: 1, zone: 'Area 2 – Tomato Section', startTime: '08:30 AM', duration: 20, date: 'Today', reason: 'completed' },
  { id: 2, zone: 'North Sector – Herb Beds', startTime: '06:00 AM', duration: 10, date: 'Today', reason: 'completed' },
  { id: 3, zone: 'Area 1 – Spinach Garden', startTime: '06:45 PM', duration: 15, date: 'Yesterday', reason: 'completed' },
  { id: 4, zone: 'Area 4 – Root Vegetables', startTime: '12:15 PM', duration: 25, date: 'Yesterday', reason: 'completed' },
];

export function safeLoadIrrigationSync() {
  try {
    const raw = localStorage.getItem(IRRIGATION_SYNC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function computeIrrigationMeta(areas) {
  const list = Array.isArray(areas) ? areas : [];
  if (list.length === 0) {
    return { totalAreas: 0, activeNow: 0, avgMoisture: 0, criticalAreas: 0 };
  }
  const activeNow = list.filter(area => area.status === 'active').length;
  const avgMoisture = Math.round(list.reduce((sum, area) => sum + area.moisture, 0) / list.length);
  const criticalAreas = list.filter(area => area.moisture < 40).length;
  return { totalAreas: list.length, activeNow, avgMoisture, criticalAreas };
}

export function buildDefaultIrrigationSnapshot() {
  return {
    areas: DEFAULT_IRRIGATION_AREAS,
    schedules: DEFAULT_IRRIGATION_SCHEDULES,
    waterLog: DEFAULT_WATER_LOG,
    lastSyncedAt: new Date().toISOString(),
    meta: computeIrrigationMeta(DEFAULT_IRRIGATION_AREAS),
  };
}

export function getIrrigationSnapshot() {
  const saved = safeLoadIrrigationSync();
  if (!saved) return buildDefaultIrrigationSnapshot();
  const areas = Array.isArray(saved.areas) && saved.areas.length > 0 ? saved.areas : DEFAULT_IRRIGATION_AREAS;
  const schedules = Array.isArray(saved.schedules) ? saved.schedules : DEFAULT_IRRIGATION_SCHEDULES;
  const waterLog = Array.isArray(saved.waterLog) ? saved.waterLog : DEFAULT_WATER_LOG;
  return {
    areas,
    schedules,
    waterLog,
    lastSyncedAt: saved.lastSyncedAt || new Date().toISOString(),
    meta: computeIrrigationMeta(areas),
  };
}
