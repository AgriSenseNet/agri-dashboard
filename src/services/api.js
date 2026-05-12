import { REST_BASE } from '../config/backend';

async function request(path, options = {}) {
  const res = await fetch(`${REST_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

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
  health: () => request('/../health'), // one level up from /api
  metrics: () => fetch(`${REST_BASE}/../metrics`).then(r => r.text()),

  getSensors: () => request('/sensors/'),
  getZone: (zoneId) => request(`/sensors/${encodeURIComponent(zoneId)}`),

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
  getTelemetryHistory: (zone, field, start, stop) => request(`/telemetry/history?zone=${encodeURIComponent(zone)}&field=${encodeURIComponent(field)}&start=${encodeURIComponent(start)}&stop=${encodeURIComponent(stop)}`),
};

