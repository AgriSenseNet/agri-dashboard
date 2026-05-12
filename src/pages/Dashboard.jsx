import React, { useMemo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBackend } from '../context/BackendContext';
import { api } from '../services/api';

// Visual-only zone metadata (image + scene type). Real crop/area/coords come from
// the backend `fields` table via BackendContext.
const ZONE_VISUALS = {
  1: { type: 'GREENHOUSE', image: '/zone1-greenhouse.webp' },
  2: { type: 'OPEN FIELD', image: '/zone2-tomato.webp' },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    zones,
    irrigationZones,
    alerts,
    connected,
    deviceStatusByZone,
    logs,
    networkByZone,
    fieldsByZone,
    weather,
  } = useBackend();
  const [telemetry, setTelemetry] = useState({});

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await api.getTelemetryZones();
        if (!cancelled) setTelemetry(data?.zones || {});
      } catch { /* InfluxDB may be unavailable */ }
    };
    load();
    const id = setInterval(load, 30_000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  const irrZones = useMemo(
    () => (irrigationZones || []).filter(z => z.id === 1 || z.id === 2).sort((a, b) => a.id - b.id),
    [irrigationZones]
  );

  const sensorByZoneNum = useMemo(() => {
    const map = {};
    (zones || []).forEach(s => {
      const num = parseInt(s.zone?.replace(/\D/g, ''), 10);
      if (num) map[num] = s;
    });
    return map;
  }, [zones]);


  const zone1Data = zones?.find(z => z.zone === 'zone1');
  const zone2Data = zones?.find(z => z.zone === 'zone2');
  const zone1Status = deviceStatusByZone.zone1;
  const zone2Status = deviceStatusByZone.zone2;
  const activeAlerts = useMemo(() => (alerts || []).filter(alert => alert?.read === false), [alerts]);
  const recentLogs = useMemo(() => (logs || []).slice(0, 3), [logs]);
  const [referenceNow] = useState(() => Date.now());

  // 6 sensor cards use zone1, fall back to first available zone
  const zone = zone1Data || zones?.[0] || {};

  // --- helpers for sensor cards ---
  const fmt = (v, decimals = 1) => v != null ? Number(v).toFixed(decimals) : '—';
  const fmtLux = (v) => {
    if (v == null) return '—';
    return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : Math.round(v).toString();
  };

  // --- helpers for devices section ---
  const META_FIELDS = new Set(['zone', 'units', 'last_updated', 'last_updated_ts', 'stale']);
  const sensorCount = (z) =>
    z ? Object.keys(z).filter(k => !META_FIELDS.has(k) && z[k] != null).length : 0;

  const signalQuality = (networkState) => {
    const dbm = networkState?.gprs_signal_dbm ?? networkState?.wifi_signal_dbm;
    if (dbm == null) return 0;
    if (dbm >= -50)      return 95;
    if (dbm >= -70)      return 80;
    if (dbm >= -85)      return 60;
    return 35;
  };

  const relTime = (ts) => {
    if (!ts) return 'No data';
    const s = Math.floor((referenceNow - ts) / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ago`;
  };

  const statusLabel = (status) => {
    if (status?.status === 'online') return 'Online';
    if (status?.status === 'offline') return 'Offline';
    return 'Unknown';
  };

  const statusDotColor = (status, zoneData) => {
    if (status?.status === 'online') return 'bg-[#24A159]';
    if (status?.status === 'offline') return 'bg-red-500';
    return !zoneData ? 'bg-zinc-300' : zoneData.stale ? 'bg-amber-400' : 'bg-zinc-300';
  };

  const lastOfflineLabel = (status) => {
    if (!status) return '';
    if (status.status === 'online' && status.last_offline_ts) {
      const s = Math.floor((referenceNow - status.last_offline_ts) / 1000);
      if (s < 60) return `Last offline ${s}s ago`;
      const m = Math.floor(s / 60);
      if (m < 60) return `Last offline ${m}m ago`;
      return `Last offline ${Math.floor(m / 60)}h ago`;
    }
    if (status.status === 'offline' && status.last_offline_ts) {
      const s = Math.floor((referenceNow - status.last_offline_ts) / 1000);
      if (s < 60) return `Offline for ${s}s`;
      const m = Math.floor(s / 60);
      if (m < 60) return `Offline for ${m}m`;
      return `Offline for ${Math.floor(m / 60)}h`;
    }
    return '';
  };

  const qualColor  = (pct) => pct >= 80 ? 'text-[#24A159]' : pct >= 50 ? 'text-amber-500' : 'text-red-500';
  const activeCount = [zone1Status, zone2Status].filter(status => status?.status === 'online').length;

  const relEventTime = (ts) => {
    if (!ts) return 'No data';
    const normalizedTs = ts < 1_000_000_000_000 ? ts * 1000 : ts;
    const s = Math.floor((referenceNow - normalizedTs) / 1000);
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ago`;
  };

  return (
    <div className="flex flex-col gap-4">

      {/* ====== ROW 1: Weather + Mini Map + Irrigation ====== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Weather Card (4 cols) — live data from /api/weather/forecast */}
        {(() => {
          const hourly = weather?.hourly;
          const daily = weather?.daily;
          // Pick the most recent hourly index (latest forecast point that's not in the future).
          const pickHourly = (key) => {
            const arr = hourly?.[key];
            if (!Array.isArray(arr) || arr.length === 0) return null;
            return arr[0];
          };
          const temp = pickHourly('temperature_2m');
          const humidity = pickHourly('relative_humidity_2m');
          const precipitation = pickHourly('precipitation');
          const windSpeed = pickHourly('wind_speed_10m');
          const tempMax = daily?.temperature_2m_max?.[0];
          const tempMin = daily?.temperature_2m_min?.[0];
          const uvIndex = daily?.uv_index_max?.[0];
          const firstZoneField = fieldsByZone?.zone1 || Object.values(fieldsByZone || {})[0];
          const lat = firstZoneField?.lat;
          const lon = firstZoneField?.lon;
          const location = lat != null && lon != null
            ? `${Number(lat).toFixed(2)}°, ${Number(lon).toFixed(2)}°`
            : 'Farm location';
          const now = new Date();
          const dateLabel = now.toLocaleDateString(undefined, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
          const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const isRaining = precipitation != null && precipitation > 0.1;
          const condition = isRaining ? 'Rainy' : (temp != null && temp >= 25 ? 'Warm' : temp != null && temp < 10 ? 'Cold' : 'Mild');
          const conditionIcon = isRaining ? 'rainy' : (temp != null && temp >= 25 ? 'wb_sunny' : 'partly_cloudy_day');
          const uvLabel = uvIndex == null ? '—' : uvIndex < 3 ? 'Low' : uvIndex < 6 ? 'Moderate' : uvIndex < 8 ? 'High' : 'Very High';

          return (
            <section className="lg:col-span-4 bg-white rounded-[20px] p-6 flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <span className="material-symbols-outlined text-base">location_on</span>
                  <span className="text-sm font-semibold">{location}</span>
                </div>
                <span className="text-on-surface-variant text-xs font-medium">{dateLabel} · {timeLabel}</span>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center flex-shrink-0 w-36">
                  <div className="flex items-start gap-1">
                    <span className="text-8xl font-black tracking-tighter text-on-surface leading-none">
                      {temp != null ? Math.round(temp) : '—'}
                    </span>
                    <span className="text-3xl font-semibold text-on-surface-variant mt-3">°C</span>
                  </div>
                  <span
                    className="material-symbols-outlined text-amber-400 mt-4"
                    style={{ fontSize: '56px', fontVariationSettings: "'FILL' 1" }}
                  >{conditionIcon}</span>
                  <p className="text-base font-bold text-on-surface mt-2">{condition}</p>
                  <p className="text-sm text-on-surface-variant mt-0.5">
                    {tempMax != null && tempMin != null
                      ? `H: ${Math.round(tempMax)}° · L: ${Math.round(tempMin)}°`
                      : '—'}
                  </p>
                </div>

                <div className="w-px self-stretch bg-zinc-100 flex-shrink-0" />

                <div className="flex-1 grid grid-cols-2 gap-3">
                  {[
                    { icon: 'air',                 label: 'Wind Speed', value: windSpeed != null ? windSpeed.toFixed(1) : '—',     unit: 'm/s' },
                    { icon: 'humidity_percentage', label: 'Humidity',   value: humidity != null ? Math.round(humidity).toString() : '—', unit: '%'   },
                    { icon: 'rainy',               label: 'Rain',       value: precipitation != null ? precipitation.toFixed(1) : '—',  unit: 'mm'  },
                    { icon: 'light_mode',          label: 'UV Index',   value: uvIndex != null ? Math.round(uvIndex).toString() : '—',  unit: uvLabel },
                  ].map(({ icon, label, value, unit }) => (
                    <div key={label} className="bg-zinc-50 rounded-xl p-3 flex flex-col items-center text-center relative overflow-hidden">
                      <div className="absolute -right-3 -bottom-3 opacity-[0.06] pointer-events-none">
                        <span className="material-symbols-outlined" style={{ fontSize: '72px' }}>{icon}</span>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant text-2xl">{icon}</span>
                      <span className="text-[10px] text-on-surface-variant uppercase font-semibold tracking-wider mt-1.5">{label}</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-black text-on-surface">{value}</span>
                        <span className="text-xs text-on-surface-variant">{unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })()}

        {/* Mini Satellite Map Card (3 cols) */}
        <section className="lg:col-span-3 bg-white rounded-[20px] overflow-hidden relative min-h-[260px]">
          <div className="absolute inset-0 z-0">
            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDuEk2xIB0yUWn0WraarWIpzRcgHgVe6ASSiU7FSv1cSbpKp44cm0JTsFLLDnQH6WayEpbzcCe6DkcBMtfT0dDUUEiQ7lqjs1veu52pYFKIgRsl5jS1iGz979cmFpFyDaIxz7wKP6IcMesabJA0vQaYaTEnXhTZIEdheK0MMQ1THvdReMzfAbsRNvgiLAzf0VkVHY0ltCNOK7hMA6wvK_7uvGbDTXPRvaUVRIY32QGR3WUcEi1eUXQOkQP5wtPXyVLji-LcPhIsmw" alt="Satellite farm view" />
          </div>

          {/* NDVI Overlay */}
          <svg className="absolute inset-0 w-full h-full z-[1]" preserveAspectRatio="none" viewBox="0 0 1000 1000">
            <polygon className="stroke-[#d97706] stroke-[3]" points="200,100 680,80 700,580 220,600" fill="rgba(217,119,6,0.35)" />
            <polygon className="stroke-[#16a34a]/60 stroke-[2]" points="720,50 950,40 960,400 740,380" fill="rgba(22,163,74,0.15)" />
          </svg>

          {/* Telemetry Zone Overlays */}
          <div className="absolute inset-0 z-[2] pointer-events-none">
            {/* Zone 1 overlay */}
            {(() => {
              const t = telemetry['zone1'] || {};
              return (
                <div className="absolute top-[28%] left-[30%] pointer-events-auto">
                  <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-xl p-2 border border-zinc-200 min-w-[110px]">
                    <p className="text-[10px] font-bold text-[#24A159] mb-1.5 tracking-wide">Zone 1</p>
                    {[
                      { icon: 'grass',             label: 'Moisture', val: t.soil_moisture,    unit: '%'  },
                      { icon: 'device_thermostat', label: 'Temp',     val: t.soil_temperature ?? t.temperature, unit: '°C' },
                      { icon: 'water_drop',        label: 'Humidity', val: t.humidity,         unit: '%'  },
                    ].filter(r => r.val != null).map(r => (
                      <div key={r.label} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[11px] text-on-surface-variant">{r.icon}</span>
                          <span className="text-[9px] text-on-surface-variant">{r.label}</span>
                        </div>
                        <span className="text-[10px] font-bold text-on-surface">{Number(r.val).toFixed(0)}{r.unit}</span>
                      </div>
                    ))}
                    {Object.keys(t).length === 0 && <p className="text-[9px] text-zinc-400 italic">No data</p>}
                  </div>
                </div>
              );
            })()}

            {/* Zone 2 overlay */}
            {(() => {
              const t = telemetry['zone2'] || {};
              return (
                <div className="absolute top-[12%] right-[5%] pointer-events-auto">
                  <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-xl p-2 border border-zinc-200 min-w-[110px]">
                    <p className="text-[10px] font-bold text-[#24A159] mb-1.5 tracking-wide">Zone 2</p>
                    {[
                      { icon: 'grass',             label: 'Moisture', val: t.soil_moisture,    unit: '%'  },
                      { icon: 'device_thermostat', label: 'Temp',     val: t.soil_temperature ?? t.temperature, unit: '°C' },
                      { icon: 'water_drop',        label: 'Humidity', val: t.humidity,         unit: '%'  },
                    ].filter(r => r.val != null).map(r => (
                      <div key={r.label} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[11px] text-on-surface-variant">{r.icon}</span>
                          <span className="text-[9px] text-on-surface-variant">{r.label}</span>
                        </div>
                        <span className="text-[10px] font-bold text-on-surface">{Number(r.val).toFixed(0)}{r.unit}</span>
                      </div>
                    ))}
                    {Object.keys(t).length === 0 && <p className="text-[9px] text-zinc-400 italic">No data</p>}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Map header */}
          <div className="absolute top-3 left-3 z-10 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${Object.keys(telemetry).length > 0 ? 'bg-[#24A159]' : 'bg-zinc-300'}`}></span>
            <p className="text-xs font-bold text-on-surface">Telemetry</p>
          </div>

          {/* Expand button */}
          <button onClick={() => navigate('/map')} className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors">
            <span className="material-symbols-outlined text-on-surface-variant text-sm">open_in_new</span>
          </button>
        </section>

        {/* Irrigation Control Panel (5 cols) */}
        <section className="lg:col-span-5 bg-white rounded-[20px] p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-on-surface">Irrigation Control</h3>
            <button onClick={() => navigate('/irrigation')} className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors">
              <span className="material-symbols-outlined text-sm text-on-surface-variant">open_in_new</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            {irrZones.map(z => {
              const visual = ZONE_VISUALS[z.id] || { type: 'FIELD', image: null };
              const isActive = z.status === 'active';
              const sensor = sensorByZoneNum[z.id];
              const moisture = sensor?.soil_moisture ?? z.moisture;
              const fieldMeta = fieldsByZone?.[`zone${z.id}`];
              const label = `Zone ${z.id}`;
              const cropLabel = fieldMeta?.crop_type
                ? `${visual.type} · ${String(fieldMeta.crop_type).toUpperCase()}`
                : visual.type;

              return (
                <div key={z.id} className="rounded-2xl border border-zinc-100 overflow-hidden flex flex-col">
                  {/* Zone image */}
                  <div className="relative aspect-[16/9] overflow-hidden bg-zinc-100">
                    {visual.image && <img src={visual.image} alt={label} className="w-full h-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute top-2 left-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold backdrop-blur-sm border ${isActive ? 'bg-[#24A159]/90 text-white border-[#24A159]/30' : 'bg-white/80 text-zinc-700 border-white/30'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white animate-pulse' : 'bg-zinc-400'}`}></span>
                        {isActive ? 'Irrigating' : 'Idle'}
                      </span>
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <p className="text-white font-bold text-xs drop-shadow">{label}</p>
                      <p className="text-white/70 text-[10px] drop-shadow">{cropLabel}</p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="px-3 py-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-on-surface-variant">Soil Moisture</p>
                      <p className="text-sm font-bold text-on-surface">{moisture != null ? `${Number(moisture).toFixed(0)}%` : '—'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-on-surface-variant">Last Watered</p>
                      <p className="text-xs font-bold text-on-surface truncate max-w-[80px]">{z.last_watered || '—'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ====== ROW 2: Sensor Cards + Device Status + Alerts ====== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Sensor Data Cards (6 cols — 3×2 grid) — live from Kafka via BackendContext */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-3">

          {/* Soil Temperature */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">thermostat</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Soil Temp</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-5xl font-black tracking-tighter leading-none">{fmt(zone.soil_temperature)}</span>
              <span className="text-2xl font-semibold">°C</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">10°C – 35°C range</p>
          </div>

          {/* Humidity */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">humidity_percentage</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Humidity</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-5xl font-black tracking-tighter leading-none">{fmt(zone.humidity)}</span>
              <span className="text-2xl font-semibold">%</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">30–90% range</p>
          </div>

          {/* Lux */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">light_mode</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Light</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-5xl font-black tracking-tighter leading-none">{fmtLux(zone.lux)}</span>
              <span className="text-2xl font-semibold">lux</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">Light intensity</p>
          </div>

          {/* Soil Moisture */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">water_drop</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Soil Moisture</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-5xl font-black tracking-tighter leading-none">{fmt(zone.soil_moisture)}</span>
              <span className="text-2xl font-semibold">%</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">20–80% range</p>
          </div>

          {/* Water Level */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">water</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Water Level</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-5xl font-black tracking-tighter leading-none">{fmt(zone.water_level)}</span>
              <span className="text-2xl font-semibold">cm</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">Tank level</p>
          </div>

          {/* Pressure */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col items-center justify-center text-center min-h-[160px] gap-1">
            <span className="material-symbols-outlined text-5xl opacity-90">speed</span>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mt-1">Pressure</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-black tracking-tighter leading-none">{fmt(zone.pressure, 0)}</span>
              <span className="text-lg font-semibold">hPa</span>
            </div>
            <p className="text-[9px] mt-1.5 opacity-70 leading-relaxed">Stable barometric</p>
          </div>
        </div>

        {/* Device Status (3 cols) */}
        <section className="lg:col-span-3 bg-white rounded-[20px] p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-on-surface">Devices</h3>
            <span className="text-xs font-bold bg-[#24A159]/10 text-[#24A159] px-2 py-0.5 rounded-full uppercase tracking-wider">
              {activeCount} Online
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {/* Sensor Kit 01 — zone1 */}
            {[
              { label: 'Sensor Kit 01', zoneData: zone1Data, status: zone1Status, network: networkByZone?.zone1 },
              { label: 'Sensor Kit 02', zoneData: zone2Data, status: zone2Status, network: networkByZone?.zone2 },
            ].map(({ label, zoneData, status, network }) => {
              const pct = signalQuality(network);
              const offlineLabel = lastOfflineLabel(status);
              return (
                <div key={label} className="p-3 bg-zinc-50 rounded-xl flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-white text-sm">memory</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-on-surface">{label}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {sensorCount(zoneData)} sensors • {statusLabel(status)}
                      </p>
                      {offlineLabel && (
                        <p className="text-xs text-on-surface-variant mt-1 font-medium">
                          {offlineLabel}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`w-2 h-2 rounded-full ${statusDotColor(status, zoneData)}`}></span>
                      <span className="text-[10px] text-on-surface-variant">{relTime(status?.ts || zoneData?.last_updated_ts)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-on-surface-variant text-sm">network_cell</span>
                      <span className="text-xs text-on-surface-variant">Signal</span>
                    </div>
                    <span className={`text-xs font-bold ${status?.status === 'offline' ? 'text-red-500' : qualColor(pct)}`}>
                      {status?.status === 'offline' ? 'Offline' : zoneData ? `${pct}%` : 'N/A'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Power Status */}
            <div className="bg-zinc-50 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-sm">battery_charging_full</span>
                <span className="text-sm font-semibold text-on-surface">Power Status</span>
              </div>
              <span className="text-sm font-bold text-[#24A159]">Solar + Battery</span>
            </div>
          </div>

          <button onClick={() => navigate('/sensors')} className="mt-3 w-full py-2 rounded-xl bg-surface-container-high text-sm font-bold text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-sm">sensors</span>
            View All Sensors
          </button>
        </section>

        {/* Alerts Section (3 cols) */}
        <section className="lg:col-span-3 bg-white rounded-[20px] p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-on-surface">Alerts & Events</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${connected ? 'bg-[#24A159]/10 text-[#24A159]' : 'bg-zinc-100 text-zinc-500'}`}>
              {connected ? 'Live' : 'Socket Offline'}
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {activeAlerts.slice(0, 2).map((alert) => {
              const isCritical = alert?.severity === 'high';
              return (
                <div key={alert.id} className={`flex items-start gap-2.5 p-3 rounded-xl border ${isCritical ? 'bg-red-50/60 border-red-100' : 'bg-amber-50/60 border-amber-100'}`}>
                  <span className={`material-symbols-outlined text-base mt-0.5 ${isCritical ? 'text-red-500' : 'text-amber-500'}`}>
                    {isCritical ? 'error' : 'warning'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-on-surface">{alert?.type || 'Alert'}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{alert?.message || 'No details provided'}</p>
                    <p className="text-[10px] text-on-surface-variant font-medium mt-1">{relEventTime(alert?.ts)}</p>
                  </div>
                </div>
              );
            })}

            <div className="pt-1">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">Recent Device Logs</p>
                <span className="text-[10px] font-semibold text-on-surface-variant">{recentLogs.length} shown</span>
              </div>
              <div className="space-y-2.5">
                {recentLogs.length > 0 ? recentLogs.map((event, index) => (
                  <div key={`${event.zone}-${event.ts}-${index}`} className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-on-surface">{event.zone}</p>
                      <span className="text-[10px] text-on-surface-variant">{relEventTime(event.ts)}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-on-surface-variant mt-1">{event.type}</p>
                    <p className="text-sm text-on-surface mt-1 leading-snug">{event.msg}</p>
                  </div>
                )) : (
                  <div className="rounded-xl border border-dashed border-zinc-200 px-3 py-4 text-center">
                    <p className="text-sm font-semibold text-on-surface">No log events yet</p>
                    <p className="text-xs text-on-surface-variant mt-1">`iot-logs` events will appear here as they arrive.</p>
                  </div>
                )}
              </div>
            </div>

            {activeAlerts.length === 0 && recentLogs.length === 0 && (
              <div className="rounded-xl border border-dashed border-zinc-200 px-3 py-4 text-center">
                <p className="text-sm font-semibold text-on-surface">No active alerts</p>
                <p className="text-xs text-on-surface-variant mt-1">The dashboard is waiting for alert and log traffic from the backend.</p>
              </div>
            )}
          </div>

          <button onClick={() => navigate('/alerts')} className="mt-3 w-full py-2 rounded-xl bg-surface-container-high text-sm font-bold text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-sm">notification_important</span>
            Open Alert Center
          </button>
        </section>
      </div>
    </div>
  );
}
