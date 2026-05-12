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
  getWeather: () => request('/weather/forecast'),

  getTelemetryZones: () => request('/telemetry/zones'),
  getTelemetryHistory: (zone, field, start, stop) =>
    request(`/telemetry/history?zone=${encodeURIComponent(zone)}&field=${encodeURIComponent(field)}&start=${encodeURIComponent(start)}&stop=${encodeURIComponent(stop)}`),
};
