import React, { useMemo, useState } from 'react';
import { useBackend } from '../context/BackendContext';
import { api } from '../services/api';

// Visual-only metadata; crop type comes from the backend `fields` table.
const ZONE_VISUALS = {
  1: { type: 'GREENHOUSE', image: '/zone1-greenhouse.webp' },
  2: { type: 'OPEN FIELD', image: '/zone2-tomato.webp' },
};

function getRecommendations(sensor, mlPrediction) {
  const recs = [];

  // ── ML recommendation comes first when available ──────────────────────────
  if (mlPrediction) {
    const action = (mlPrediction.predicted_label || '').toUpperCase();
    const vol = Number(mlPrediction.predicted_value ?? 0);
    const reason = (mlPrediction.metadata?.reason || '').replace(/_/g, ' ').toLowerCase();
    const prob = mlPrediction.metadata?.probability;
    if (action === 'IRRIGATE' && vol > 0) {
      recs.push({
        text: `ML model recommends ${vol.toFixed(1)} mm of irrigation${prob != null ? ` (confidence ${(prob * 100).toFixed(0)}%)` : ''}${reason ? ` — ${reason}` : ''}.`,
        icon: 'auto_awesome',
        color: 'text-[#24A159]',
      });
    } else if (action === 'HOLD') {
      recs.push({
        text: `ML model recommends holding irrigation${reason ? ` — ${reason}` : ''}.`,
        icon: 'auto_awesome',
        color: 'text-sky-500',
      });
    }
  }

  if (!sensor && recs.length === 0)
    return [{ text: 'No sensor data available for this zone.', icon: 'info', color: 'text-zinc-400' }];

  if (sensor?.soil_moisture != null) {
    if (sensor.soil_moisture < 30)
      recs.push({ text: `Soil moisture is low (${sensor.soil_moisture.toFixed(0)}%). Start irrigation soon.`, icon: 'water_drop', color: 'text-red-500' });
    else if (sensor.soil_moisture > 75)
      recs.push({ text: `Soil moisture is high (${sensor.soil_moisture.toFixed(0)}%). Hold irrigation.`, icon: 'water_drop', color: 'text-sky-500' });
  }

  if (sensor?.humidity != null && sensor.humidity > 85)
    recs.push({ text: `High humidity (${sensor.humidity.toFixed(0)}%). Reduce duration to prevent disease.`, icon: 'humidity_high', color: 'text-amber-500' });

  if (sensor?.soil_temperature != null) {
    if (sensor.soil_temperature > 30)
      recs.push({ text: `Soil temp is high (${sensor.soil_temperature.toFixed(1)}°C). Irrigate early morning to reduce evaporation.`, icon: 'thermostat', color: 'text-orange-500' });
    else if (sensor.soil_temperature < 10)
      recs.push({ text: `Soil temp is low (${sensor.soil_temperature.toFixed(1)}°C). Reduce watering frequency.`, icon: 'thermostat', color: 'text-blue-400' });
  }

  if (sensor?.water_level != null && sensor.water_level < 10)
    recs.push({ text: `Water level is low (${sensor.water_level.toFixed(0)} cm). Check supply tank.`, icon: 'water', color: 'text-red-500' });

  if (recs.length === 0)
    recs.push({ text: 'Conditions look good. No immediate action needed.', icon: 'check_circle', color: 'text-[#24A159]' });

  return recs;
}

export default function Irrigation() {
  const { zones: sensorZones, irrigationZones, triggerIrrigation, connected, predictionsByZone, fieldsByZone } = useBackend();
  const [busyZone, setBusyZone] = useState(null);
  const [durations, setDurations] = useState({ 1: 15, 2: 15 });
  const [error, setError] = useState('');

  const zones = useMemo(
    () => (irrigationZones || []).filter(z => z.id === 1 || z.id === 2).sort((a, b) => a.id - b.id),
    [irrigationZones]
  );

  const sensorByZone = useMemo(() => {
    const map = {};
    (sensorZones || []).forEach(s => {
      const num = parseInt(s.zone?.replace(/\D/g, ''), 10);
      if (num) map[num] = s;
    });
    return map;
  }, [sensorZones]);

  const onToggle = async (zone) => {
    const duration = durations[zone.id] ?? 15;
    const triggeredAt = new Date().toISOString();
    try {
      setError('');
      setBusyZone(zone.id);
      await triggerIrrigation({ zoneId: zone.id, action: 'TOGGLE', reason: 'web', duration });
      // Fire-and-forget: notify C2 optimization model
      api.notifyOptimize({ zone_id: zone.id, action: 'TOGGLE', duration, triggered_at: triggeredAt }).catch(() => {});
    } catch (err) {
      const message = err?.message || 'Failed to trigger irrigation. Please try again.';
      setError(message);
    } finally {
      setBusyZone(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6 font-['Inter']">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Irrigation Control</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Live sync: {connected ? 'connected' : 'offline'} · updates via Socket.IO
          </p>
          {error ? <p className="text-xs text-red-600 mt-2">{error}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {zones.map((z) => {
          const visual = ZONE_VISUALS[z.id] || { type: 'FIELD', image: null };
          const isActive = z.status === 'active';
          const sensor = sensorByZone[z.id];
          const zoneKey = `zone${z.id}`;
          const mlPrediction = predictionsByZone?.[zoneKey]?.irrigation || null;
          const fieldMeta = fieldsByZone?.[zoneKey];
          const meta = {
            label: `Zone ${z.id}`,
            type: fieldMeta?.crop_type
              ? `${visual.type} · ${String(fieldMeta.crop_type).toUpperCase()}`
              : visual.type,
            image: visual.image,
          };
          const recs = getRecommendations(sensor, mlPrediction);
          const moisture = sensor?.soil_moisture ?? z.moisture;

          return (
            <div key={z.id} className="bg-white rounded-[20px] border border-zinc-100 shadow-sm overflow-hidden flex flex-col">

              {/* Zone image — 4:3, not full square */}
              <div className="aspect-[4/3] w-full relative overflow-hidden bg-zinc-100">
                {meta.image && (
                  <img src={meta.image} alt={meta.label} className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                {/* Status badge */}
                <div className="absolute top-4 left-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm backdrop-blur-sm border ${isActive ? 'bg-[#24A159]/90 text-white border-[#24A159]/40' : 'bg-white/80 text-zinc-700 border-white/40'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white animate-pulse' : 'bg-zinc-400'}`}></span>
                    {isActive ? 'Irrigating' : 'Idle'}
                  </span>
                </div>

                {/* Zone label */}
                <div className="absolute bottom-4 left-4">
                  <p className="text-white font-bold text-lg drop-shadow">{meta.label}</p>
                  <p className="text-white/80 text-xs drop-shadow">{meta.type}</p>
                </div>
              </div>

              {/* Zone stats */}
              <div className="px-5 pt-4 pb-3 grid grid-cols-3 gap-3 border-b border-zinc-100">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">Soil Moisture</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5">
                    {moisture != null ? `${Number(moisture).toFixed(0)}%` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">Last Watered</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5 truncate" title={z.last_watered}>{z.last_watered || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">Status</p>
                  <p className={`text-sm font-bold mt-0.5 ${isActive ? 'text-[#24A159]' : 'text-zinc-400'}`}>
                    {isActive ? 'Active' : 'Idle'}
                  </p>
                </div>
              </div>

              {/* Duration + Toggle */}
              <div className="px-5 py-4 flex items-center gap-3 border-b border-zinc-100">
                <div className="flex items-center gap-2 flex-1">
                  <label className="text-xs font-semibold text-on-surface-variant whitespace-nowrap">Duration (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={durations[z.id] ?? 15}
                    onChange={e => setDurations(prev => ({ ...prev, [z.id]: Math.max(1, Math.min(120, Number(e.target.value))) }))}
                    className="w-20 text-sm font-bold text-on-surface border border-zinc-200 rounded-lg px-2 py-1.5 text-center focus:outline-none focus:ring-1 focus:ring-[#24A159]"
                  />
                </div>
                <button
                  onClick={() => onToggle(z)}
                  disabled={busyZone === z.id}
                  className={`px-5 py-2 rounded-xl text-sm font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                    isActive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-[#24A159] hover:bg-[#1d8a4b] text-white'
                  }`}
                >
                  {busyZone === z.id ? 'Working…' : isActive ? 'Stop Irrigation' : 'Start Irrigation'}
                </button>
              </div>

              {/* Recommendations */}
              <div className="px-5 py-4 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-3">Irrigation Optimization</p>
                <div className="flex flex-col gap-2">
                  {recs.map((r, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className={`material-symbols-outlined text-base mt-0.5 shrink-0 ${r.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{r.icon}</span>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
