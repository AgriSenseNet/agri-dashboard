import { REST_BASE } from '../config/backend';
import keycloak from '../keycloak';

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(keycloak.token ? { Authorization: `Bearer ${keycloak.token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${REST_BASE}${path}`, { ...options, headers });

  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const detail = data?.detail || data?.message || 'Request failed';
    throw new Error(detail);
  }
  return data;
}

export const api = {
  health: () => request('/../health'),
  metrics: () => fetch(`${REST_BASE}/../metrics`).then(r => r.text()),

  getSensors: () => request('/sensors/'),
  getZone: (zoneId) => request(`/sensors/${encodeURIComponent(zoneId)}`),
  getDevices: () => request('/devices/'),
  getDevice: (zoneId) => request(`/devices/${encodeURIComponent(zoneId)}`),
  getLogs: ({ zone, limit = 100 } = {}) => {
    const params = new URLSearchParams();
    if (zone) params.set('zone', zone);
    if (limit != null) params.set('limit', String(limit));
    const query = params.toString();
    return request(`/logs/${query ? `?${query}` : ''}`);
  },

  getIrrigationZones: () => request('/irrigation/zones'),
  triggerIrrigation: ({ zone_id, action = 'TOGGLE', reason, duration }) =>
    request('/irrigation/trigger', {
      method: 'POST',
      body: JSON.stringify({ zone_id, action, reason, duration }),
    }),

  notifyOptimize: ({ zone_id, action, duration, triggered_at }) =>
    request('/irrigation/notify-optimize', {
      method: 'POST',
      body: JSON.stringify({ zone_id, action, duration, triggered_at }),
    }),

  getAlerts: (limit = 100) => request(`/alerts?limit=${limit}`),
  getWeather: ({ lat, lon } = {}) => {
    const params = new URLSearchParams();
    if (lat != null) params.set('lat', String(lat));
    if (lon != null) params.set('lon', String(lon));
    return request(`/weather/forecast${params.toString() ? `?${params}` : ''}`);
  },
  getFields: () => request('/fields/'),
  getField: (fieldId) => request(`/fields/${encodeURIComponent(fieldId)}`),

  getTelemetryZones: () => request('/telemetry/zones'),
  getTelemetryHistory: (zone, field, start, stop) =>
    request(`/telemetry/history?zone=${encodeURIComponent(zone)}&field=${encodeURIComponent(field)}&start=${encodeURIComponent(start)}&stop=${encodeURIComponent(stop)}`),

  // ── ML predictions (read from Postgres `predictions` / `anomaly_events`) ─────
  getPredictionsSnapshot: (fieldId = 'zone1') =>
    request(`/predictions/snapshot?field_id=${encodeURIComponent(fieldId)}`),
  getYieldPrediction: (fieldId, { history = 0 } = {}) => {
    const params = new URLSearchParams({ field_id: fieldId });
    if (history) params.set('history', String(history));
    return request(`/analytics/yield?${params}`);
  },
  getSoilForecast: (fieldId, horizonHours) => {
    const params = new URLSearchParams({ field_id: fieldId });
    if (horizonHours) params.set('horizon_hours', String(horizonHours));
    return request(`/analytics/soil-forecast?${params}`);
  },
  getGrowthStage: (fieldId) =>
    request(`/growth/stage?field_id=${encodeURIComponent(fieldId)}`),
  getWaterStress: (fieldId) =>
    request(`/water-stress/?field_id=${encodeURIComponent(fieldId)}`),
  getIrrigationRecommendation: (fieldId) =>
    request(`/irrigation/recommendation?field_id=${encodeURIComponent(fieldId)}`),
  getAnomalies: ({ fieldId, deviceId, timeWindowHours = 24, limit = 200 } = {}) => {
    const params = new URLSearchParams();
    if (fieldId) params.set('field_id', fieldId);
    if (deviceId) params.set('device_id', deviceId);
    if (timeWindowHours != null) params.set('time_window_hours', String(timeWindowHours));
    if (limit != null) params.set('limit', String(limit));
    return request(`/alerts/anomalies${params.toString() ? `?${params}` : ''}`);
  },
};
