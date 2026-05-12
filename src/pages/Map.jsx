import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sky, Text } from '@react-three/drei';
import { api } from '../services/api';
import { useBackend } from '../context/BackendContext';

// ─── helpers ────────────────────────────────────────────────────────────────

const fmtV = (v, dec = 1) => v != null ? Number(v).toFixed(dec) : '—';

const relTime = (ts) => {
  if (!ts) return null;
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 10)   return 'just now';
  if (s < 60)   return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)} hr ago`;
};

// ─── zone & sensor metadata ──────────────────────────────────────────────────

// Visual-only metadata; crop, lat/lon and soil_ph come from the backend `fields` table.
const ZONE_VISUALS = {
  1: { type: 'GREENHOUSE' },
  2: { type: 'OPEN FIELD' },
};

const SENSOR_CONFIG = [
  { key: 'soil_temperature', label: 'Soil Temperature', icon: 'thermostat',        color: '#f97316', unit: '°C',   dec: 1 },
  { key: 'temperature',      label: 'Temperature',      icon: 'device_thermostat', color: '#ef4444', unit: '°C',   dec: 1 },
  { key: 'humidity',         label: 'Humidity',         icon: 'water_drop',        color: '#3b82f6', unit: '%',    dec: 1 },
  { key: 'soil_moisture',    label: 'Soil Moisture',    icon: 'grass',             color: '#22c55e', unit: '%',    dec: 1 },
  { key: 'water_level',      label: 'Water Level',      icon: 'water',             color: '#0ea5e9', unit: ' cm',  dec: 1 },
  { key: 'pressure',         label: 'Pressure',         icon: 'compress',          color: '#8b5cf6', unit: ' hPa', dec: 1 },
  { key: 'lux',             label: 'Light (Lux)',      icon: 'wb_sunny',          color: '#f59e0b', unit: ' lx',  dec: 0 },
  { key: 'rainfall',         label: 'Rainfall',         icon: 'rainy',             color: '#60a5fa', unit: ' mm',  dec: 1 },
];

const luxLabel = (v) => {
  if (v == null) return '—';
  if (v > 50000) return 'Bright';
  if (v > 10000) return 'Sunny';
  if (v > 1000)  return 'Cloudy';
  return 'Dim';
};

/**
 * Convert time-series [{time, value}] to an SVG path in viewBox 0 0 1000 200.
 * X is mapped by position within the 24-hour window starting at dayStart.
 */
const toSvgPath = (points, maxVal = 100, dayStart) => {
  if (!points?.length || !dayStart) return '';
  const dayStartMs = dayStart.getTime();
  const DAY_MS = 86_400_000;
  return points.map((p, i) => {
    const x = Math.min(Math.max(((new Date(p.time).getTime() - dayStartMs) / DAY_MS) * 1000, 0), 1000);
    const y = 200 - Math.min(Math.max((p.value / maxVal) * 200, 0), 200);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
};

// ─── 3D Components ───────────────────────────────────────────────────────────

function Billboard({ text, position, color }) {
  const ref = useRef();
  useFrame(({ camera }) => { if (ref.current) ref.current.quaternion.copy(camera.quaternion); });
  return (
    <group position={position} ref={ref}>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[6, 0.8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
      </mesh>
      <Text position={[0, 0, 0]} fontSize={0.4} color={color} anchorX="center" anchorY="middle">
        {text}
      </Text>
    </group>
  );
}

function GreenhouseScene({ zoneData }) {
  const d = zoneData || {};
  return (
    <group>
      <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} /><meshStandardMaterial color="#3d6b45" />
      </mesh>
      <Box args={[12, 0.2, 0.2]} position={[0, 4, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12, 0.2, 0.2]} position={[0, 4, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[-6, 2, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[6, 2, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[-6, 2, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[6, 2, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[-6, 5, 2]} rotation={[Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[6, 5, 2]} rotation={[Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[-6, 5, -2]} rotation={[-Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[6, 5, -2]} rotation={[-Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12, 0.2, 0.2]} position={[0, 6, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12.2, 4.2, 8.2]} position={[0, 2, 0]} material-transparent material-opacity={0.2} material-color="#a5f3fc" />
      <group position={[0, 0, 0]}>
        <Box args={[10, 0.5, 1]} position={[0, 0, 2]}><meshStandardMaterial color="#5c4033" /></Box>
        {[-4, -2, 0, 2, 4].map((x, i) => (
          <group key={`r1-${i}`} position={[x, 0.5, 2]}>
            <Cylinder args={[0.1, 0.1, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#22c55e" /></Cylinder>
            <Box args={[0.6, 0.6, 0.6]} position={[0, 2, 0]}><meshStandardMaterial color="#15803d" /></Box>
            <mesh position={[0.4, 1.5, 0.2]}><sphereGeometry args={[0.15]} /><meshStandardMaterial color="#ef4444" /></mesh>
          </group>
        ))}
        <Box args={[10, 0.5, 1]} position={[0, 0, -2]}><meshStandardMaterial color="#5c4033" /></Box>
        {[-4, -2, 0, 2, 4].map((x, i) => (
          <group key={`r2-${i}`} position={[x, 0.5, -2]}>
            <Cylinder args={[0.1, 0.1, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#22c55e" /></Cylinder>
            <Box args={[0.6, 0.6, 0.6]} position={[0, 2, 0]}><meshStandardMaterial color="#15803d" /></Box>
            <mesh position={[0.4, 1.5, 0.2]}><sphereGeometry args={[0.15]} /><meshStandardMaterial color="#ef4444" /></mesh>
          </group>
        ))}
      </group>
      <group position={[0, 7, 0]}>
        <Billboard text={`Soil Temp: ${fmtV(d.soil_temperature ?? d.temperature)}°C`} position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text={`Soil Moisture: ${fmtV(d.soil_moisture)}%`}                  position={[0, 0.5, 0]}  color="#3b82f6" />
        <Billboard text={`Humidity: ${fmtV(d.humidity)}%`}                            position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text={`Water Level: ${fmtV(d.water_level)} cm`}                    position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>
    </group>
  );
}

function OpenBedScene({ zoneData }) {
  const d = zoneData || {};
  return (
    <group>
      <Sky distance={450000} sunPosition={[10, 5, 10]} inclination={0.2} azimuth={0.25} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[25, 25]} /><meshStandardMaterial color="#654321" />
      </mesh>
      <group position={[0, 0, 0]}>
        {[-6, -2, 2, 6].map((z, j) => (
          <group key={`row-${j}`}>
            <Box args={[18, 0.8, 1.5]} position={[0, -0.1, z]}><meshStandardMaterial color="#4a3018" /></Box>
            {[-8, -5, -2, 1, 4, 7].map((x, i) => (
              <group key={`pl-${j}-${i}`} position={[x, 0.3, z]}>
                <Cylinder args={[0.1, 0.1, 1.5]} position={[0, 0.75, 0]}><meshStandardMaterial color="#16a34a" /></Cylinder>
                <Box args={[1.2, 0.8, 1.2]} position={[0, 1.2, 0]}><meshStandardMaterial color="#15803d" /></Box>
                <mesh position={[0.5, 0.8, 0.5]} rotation={[0, 0, Math.PI / 4]}><cylinderGeometry args={[0.02, 0.08, 0.3]} /><meshStandardMaterial color="#ef4444" /></mesh>
                <mesh position={[-0.5, 1.0, -0.5]} rotation={[0, 0, -Math.PI / 6]}><cylinderGeometry args={[0.02, 0.08, 0.3]} /><meshStandardMaterial color="#ef4444" /></mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
      <group position={[0, 5, 0]}>
        <Billboard text={`Soil Temp: ${fmtV(d.soil_temperature ?? d.temperature)}°C`} position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text={`Soil Moisture: ${fmtV(d.soil_moisture)}%`}                  position={[0, 0.5, 0]}  color="#3b82f6" />
        <Billboard text={`Humidity: ${fmtV(d.humidity)}%`}                            position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text={`Water Level: ${fmtV(d.water_level)} cm`}                    position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>
    </group>
  );
}

// ─── Main Map Component ───────────────────────────────────────────────────────

const GRAPH_FIELDS = {
  soil_temp:  { field: 'soil_temperature', label: 'Soil Temp',   maxVal: 50,     color: '#24A159', bg: 'bg-green-50',   border: 'border-green-200',   unit: '°C'   },
  air_temp:   { field: 'temperature',      label: 'Air Temp',    maxVal: 50,     color: '#4ade80', bg: 'bg-emerald-50', border: 'border-emerald-200', unit: '°C'   },
  moisture:   { field: 'soil_moisture',    label: 'Moisture',    maxVal: 100,    color: '#006a36', bg: 'bg-primary/5',  border: 'border-primary/20',  unit: '%'    },
  humidity:   { field: 'humidity',         label: 'Humidity',    maxVal: 100,    color: '#fb923c', bg: 'bg-orange-50',  border: 'border-orange-200',  unit: '%'    },
  water:      { field: 'water_level',      label: 'Water Level', maxVal: 100,    color: '#38bdf8', bg: 'bg-sky-50',     border: 'border-sky-200',     unit: ' cm'  },
  lux:        { field: 'lux',             label: 'Light',       maxVal: 100000, color: '#fbbf24', bg: 'bg-yellow-50',  border: 'border-yellow-200',  unit: ' lx'  },
  pressure:   { field: 'pressure',         label: 'Pressure',    maxVal: 1100,   color: '#a78bfa', bg: 'bg-purple-50',  border: 'border-purple-200',  unit: ' hPa' },
  rainfall:   { field: 'rainfall',         label: 'Rainfall',    maxVal: 50,     color: '#60a5fa', bg: 'bg-blue-50',    border: 'border-blue-200',    unit: ' mm'  },
};

export default function Map() {
  const [activeArea, setActiveArea] = useState(1);
  const containerRef              = useRef(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d;
  });
  const [activeGraphs, setActiveGraphs] = useState({
    soil_temp: true, air_temp: false, moisture: true, humidity: false,
    water: false, lux: false, pressure: false, rainfall: false,
  });

  // ── telemetry state ──────────────────────────────────────────────
  const [telemetry, setTelemetry]   = useState({});       // latest per zone
  const [history, setHistory]       = useState({});        // { temp: [], moisture: [], ... }
  const [telemetryOk, setTelemetryOk] = useState(null);   // null=loading, true/false

  const zoneKey = `zone${activeArea}`;
  const zoneData = telemetry[zoneKey] || {};

  // Poll latest zone snapshot every 30 s
  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      try {
        const res = await api.getTelemetryZones();
        if (!cancelled) { setTelemetry(res?.zones || {}); setTelemetryOk(true); }
      } catch { if (!cancelled) setTelemetryOk(false); }
    };
    fetch();
    const id = setInterval(fetch, 30_000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  // Fetch history for the selected 24-hour window
  const fetchHistory = useCallback(async () => {
    const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
    const isTodaySelected = selectedDate.getTime() === todayMid.getTime();
    const start = selectedDate.toISOString();
    const stop = (isTodaySelected ? new Date() : new Date(selectedDate.getTime() + 86_400_000)).toISOString();
    const results = {};
    await Promise.allSettled(
      Object.entries(GRAPH_FIELDS).map(async ([key, cfg]) => {
        try {
          const res = await api.getTelemetryHistory(zoneKey, cfg.field, start, stop);
          results[key] = res?.points || [];
        } catch { results[key] = []; }
      })
    );
    setHistory(results);
  }, [zoneKey, selectedDate]);

  useEffect(() => {
    fetchHistory();
    const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
    if (selectedDate.getTime() !== todayMid.getTime()) return;
    const id = setInterval(fetchHistory, 30_000);
    return () => clearInterval(id);
  }, [fetchHistory, selectedDate]);

  const toggleGraph = (key) => setActiveGraphs(prev => ({ ...prev, [key]: !prev[key] }));

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  };

  // Last 7 calendar days as midnight Date objects
  const pastDates = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); d.setHours(0, 0, 0, 0); return d;
  });
  const getDateLabel = (d) => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return d.getTime() === t.getTime() ? 'Today' : `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
  };

  // 24-hour window for the selected date
  const dayStart = selectedDate;
  const todayMidnight = new Date(); todayMidnight.setHours(0, 0, 0, 0);
  const isToday = dayStart.getTime() === todayMidnight.getTime();
  const nowX = isToday ? ((new Date().getTime() - dayStart.getTime()) / 86_400_000) * 1000 : null;

  // ── backend context — sensor zones + irrigation + field metadata ───────
  const { zones: sensorZones, irrigationZones, fieldsByZone } = useBackend();
  const zone1Field = fieldsByZone?.zone1;
  const zone2Field = fieldsByZone?.zone2;

  const deviceStatus = (zoneKey) => {
    const z = (sensorZones || []).find(s => s.zone === zoneKey);
    if (!z?.last_updated_ts) return { label: 'No Data', ok: false };
    const ageMs = Date.now() - z.last_updated_ts;
    return ageMs < 300_000
      ? { label: 'Connected', ok: true }
      : { label: 'Offline',   ok: false };
  };

  const irrStatus = (zoneNum) => {
    const iz = (irrigationZones || []).find(z => z.id === zoneNum);
    if (!iz) return { label: 'Unknown', icon: 'help_outline' };
    if (iz.is_active) return { label: 'Active', icon: 'water_drop' };
    if (iz.next_scheduled) return { label: 'Scheduled', icon: 'schedule' };
    return { label: 'Idle', icon: 'water' };
  };

  const z1Dev = deviceStatus('zone1');
  const z2Dev = deviceStatus('zone2');
  const z1Irr = irrStatus(1);
  const z2Irr = irrStatus(2);
  const activeZoneDev = activeArea === 1 ? z1Dev : z2Dev;

  const activeZoneSensors = (sensorZones || []).find(s => s.zone === zoneKey);
  const lastUpdated = activeZoneSensors?.last_updated_ts;

  // ── sidebar zone data helpers ──────────────────────────────────
  const zone1 = telemetry['zone1'] || {};
  const zone2 = telemetry['zone2'] || {};

  return (
    <main className="flex flex-col lg:flex-row w-full h-full pt-16 lg:pl-20">

      {/* ── Left Sidebar ─────────────────────────────────────────── */}
      <section className="w-full lg:w-96 flex flex-col border-r border-outline-variant/15 bg-surface-container-low overflow-y-auto z-10 sticky top-16" style={{ height: 'calc(100vh - 64px)' }}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">Sectors</h2>
            {/* Telemetry status dot */}
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full ${telemetryOk === true ? 'bg-green-50 text-green-700' : telemetryOk === false ? 'bg-red-50 text-red-600' : 'bg-zinc-100 text-zinc-500'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${telemetryOk === true ? 'bg-[#24A159] animate-pulse' : telemetryOk === false ? 'bg-red-500' : 'bg-zinc-400'}`}></span>
              {telemetryOk === true ? 'Live' : telemetryOk === false ? 'InfluxDB offline' : 'Connecting…'}
            </span>
          </div>

          <div className="space-y-4">

            {/* Area 1: Greenhouse */}
            <div
              onClick={() => setActiveArea(1)}
              className={`p-5 rounded-[20px] shadow-sm transition-all cursor-pointer ${activeArea === 1 ? 'bg-[#24A159] shadow-md' : 'bg-surface-container-lowest border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className={`font-bold text-lg ${activeArea === 1 ? 'text-white' : 'text-on-surface'}`}>Area 1</h3>
                  <p className={`text-xs font-bold uppercase tracking-widest ${activeArea === 1 ? 'text-white/80' : 'text-[#24A159]'}`}>Greenhouse</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>Crop</span>
                  <span className={`text-xl font-semibold ${activeArea === 1 ? 'text-white' : ''}`}>{zone1Field?.crop_type || '—'}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>{zone1Field?.soil_ph != null ? 'Soil pH' : 'Land Area'}</span>
                  <span className={`text-xl font-semibold ${activeArea === 1 ? 'text-white' : ''}`}>
                    {zone1Field?.soil_ph != null ? Number(zone1Field.soil_ph).toFixed(1) : '100'}
                    <span className={`text-sm font-normal ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>{zone1Field?.soil_ph != null ? ' pH' : ' m²'}</span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>Device Status</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${activeArea === 1 ? 'text-white' : z1Dev.ok ? 'text-[#24A159]' : 'text-zinc-400'}`}>
                    <span className={`w-2 h-2 rounded-full ${activeArea === 1 ? 'bg-white' : z1Dev.ok ? 'bg-[#24A159]' : 'bg-zinc-400'}`}></span>
                    {z1Dev.label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>Irrigation</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${activeArea === 1 ? 'text-white' : z1Irr.label === 'Active' ? 'text-[#0ea5e9]' : z1Irr.label === 'Scheduled' ? 'text-amber-500' : 'text-zinc-400'}`}>
                    <span className="material-symbols-outlined text-xs">{z1Irr.icon}</span>
                    {z1Irr.label}
                  </span>
                </div>
              </div>

              {/* Live Microclimate — Zone 1 */}
              <div className={`mt-4 pt-4 border-t ${activeArea === 1 ? 'border-white/20' : 'border-zinc-100'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-widest mb-2.5 block ${activeArea === 1 ? 'text-white/70' : 'text-on-surface-variant'}`}>Microclimate</span>
                <div className="grid grid-cols-4 gap-2">
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 1 ? 'bg-white/15' : 'bg-sky-50'}`}>
                    <span className="material-symbols-outlined text-amber-400 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
                    <span className={`text-[10px] font-bold ${activeArea === 1 ? 'text-white' : 'text-on-surface'}`}>{luxLabel(zone1.lux)}</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 1 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-red-400 text-xl">thermostat</span>
                    <span className={`text-[10px] font-bold ${activeArea === 1 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone1.soil_temperature ?? zone1.temperature)}°C</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 1 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-blue-400 text-xl">humidity_percentage</span>
                    <span className={`text-[10px] font-bold ${activeArea === 1 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone1.humidity, 0)}%</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 1 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-emerald-600 text-xl">grass</span>
                    <span className={`text-[10px] font-bold ${activeArea === 1 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone1.soil_moisture, 0)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Area 2: Open Bed */}
            <div
              onClick={() => setActiveArea(2)}
              className={`p-5 rounded-[20px] shadow-sm transition-all cursor-pointer ${activeArea === 2 ? 'bg-[#24A159] shadow-md' : 'bg-surface-container-lowest border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className={`font-bold text-lg ${activeArea === 2 ? 'text-white' : 'text-on-surface'}`}>Area 2</h3>
                  <p className={`text-xs font-bold uppercase tracking-widest ${activeArea === 2 ? 'text-white/80' : 'text-amber-600'}`}>Open Bed</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>Crop</span>
                  <span className={`text-xl font-semibold ${activeArea === 2 ? 'text-white' : ''}`}>{zone2Field?.crop_type || '—'}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>{zone2Field?.soil_ph != null ? 'Soil pH' : 'Land Area'}</span>
                  <span className={`text-xl font-semibold ${activeArea === 2 ? 'text-white' : ''}`}>
                    {zone2Field?.soil_ph != null ? Number(zone2Field.soil_ph).toFixed(1) : '200'}
                    <span className={`text-sm font-normal ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>{zone2Field?.soil_ph != null ? ' pH' : ' m²'}</span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>Device Status</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${activeArea === 2 ? 'text-white' : z2Dev.ok ? 'text-[#24A159]' : 'text-zinc-400'}`}>
                    <span className={`w-2 h-2 rounded-full ${activeArea === 2 ? 'bg-white' : z2Dev.ok ? 'bg-[#24A159]' : 'bg-zinc-400'}`}></span>
                    {z2Dev.label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>Irrigation</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${activeArea === 2 ? 'text-white' : z2Irr.label === 'Active' ? 'text-[#0ea5e9]' : z2Irr.label === 'Scheduled' ? 'text-amber-500' : 'text-zinc-400'}`}>
                    <span className="material-symbols-outlined text-xs">{z2Irr.icon}</span>
                    {z2Irr.label}
                  </span>
                </div>
              </div>

              {/* Live Microclimate — Zone 2 */}
              <div className={`mt-4 pt-4 border-t ${activeArea === 2 ? 'border-white/20' : 'border-zinc-100'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-widest mb-2.5 block ${activeArea === 2 ? 'text-white/70' : 'text-on-surface-variant'}`}>Outdoor Weather</span>
                <div className="grid grid-cols-4 gap-2">
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 2 ? 'bg-white/15' : 'bg-amber-50'}`}>
                    <span className="material-symbols-outlined text-amber-400 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
                    <span className={`text-[10px] font-bold ${activeArea === 2 ? 'text-white' : 'text-on-surface'}`}>{luxLabel(zone2.lux)}</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 2 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-red-400 text-xl">thermostat</span>
                    <span className={`text-[10px] font-bold ${activeArea === 2 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone2.soil_temperature ?? zone2.temperature)}°C</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 2 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-blue-400 text-xl">humidity_percentage</span>
                    <span className={`text-[10px] font-bold ${activeArea === 2 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone2.humidity, 0)}%</span>
                  </div>
                  <div className={`flex flex-col items-center rounded-xl p-2.5 gap-1 ${activeArea === 2 ? 'bg-white/15' : 'bg-zinc-50'}`}>
                    <span className="material-symbols-outlined text-emerald-600 text-xl">grass</span>
                    <span className={`text-[10px] font-bold ${activeArea === 2 ? 'text-white' : 'text-on-surface'}`}>{fmtV(zone2.soil_moisture, 0)}%</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Main View Area ────────────────────────────────────────── */}
      <section className="flex-1 overflow-y-auto p-4 lg:p-5 bg-zinc-50" style={{ height: 'calc(100vh - 64px)' }}>

        {/* White rounded card — same style as Sensors page right column */}
        <div className="bg-white rounded-[20px] border border-zinc-100 shadow-sm overflow-hidden flex flex-col h-full">

          {/* Card Header */}
          <div className="p-5 border-b border-zinc-100 shrink-0 flex justify-between items-center">
            <h3 className="text-xl font-bold text-on-surface">Zone {activeArea} Overview</h3>
            <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors border border-zinc-200">
              <span className="material-symbols-outlined text-sm text-on-surface-variant">more_horiz</span>
            </button>
          </div>

          {/* 3D Scene — mirrors zone image block in Sensors page */}
          <div ref={containerRef} className="relative w-full shrink-0 bg-zinc-900 overflow-hidden border-b border-zinc-100" style={{ height: '52%', minHeight: '300px', maxHeight: '500px' }}>
            {/* Online badge */}
            <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm border border-white/40">
              <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle ${activeZoneDev.ok ? 'bg-[#24A159]' : 'bg-amber-400'}`}></span>
              <span className={activeZoneDev.ok ? 'text-emerald-800' : 'text-amber-700'}>
                {activeZoneDev.ok ? 'Online • Transmitting' : 'Stale • No recent data'}
              </span>
            </div>
            {/* Fullscreen */}
            <button onClick={toggleFullscreen} className="absolute right-4 top-4 z-10 bg-white/90 backdrop-blur-sm shadow w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white text-on-surface">
              <span className="material-symbols-outlined text-base">fullscreen</span>
            </button>
            {/* 3D Canvas */}
            <Canvas camera={{ position: [0, 8, 12], fov: 50 }} style={{ width: '100%', height: '100%' }}>
              <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
              {activeArea === 1 ? <GreenhouseScene zoneData={zone1} /> : <OpenBedScene zoneData={zone2} />}
            </Canvas>
            {/* Zone label overlay */}
            <div className="absolute bottom-3 left-4 pointer-events-none">
              <p className="text-white font-bold text-sm drop-shadow">Zone {activeArea}</p>
              <p className="text-white/80 text-xs drop-shadow uppercase tracking-wide">
                {ZONE_VISUALS[activeArea]?.type || 'FIELD'}
                {(activeArea === 1 ? zone1Field : zone2Field)?.crop_type
                  ? ` · ${(activeArea === 1 ? zone1Field : zone2Field).crop_type}`
                  : ''}
              </p>
            </div>
          </div>

          {/* Telemetry section — compact, inside same card */}
          <div className="flex-1 flex flex-col min-h-0">

            {/* Calendar Bar */}
            <div className="border-b border-zinc-100 px-4 py-2 flex items-center gap-2 shrink-0">
              <label className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors shrink-0 cursor-pointer flex items-center justify-center relative" title="Pick a date">
                <span className="material-symbols-outlined text-on-surface-variant text-lg">calendar_today</span>
                <input type="date" className="absolute opacity-0 w-0 h-0" onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, day] = e.target.value.split('-').map(Number);
                    setSelectedDate(new Date(y, m - 1, day));
                  }
                }} />
              </label>
              <div className="flex-1 flex items-center justify-between">
                {pastDates.map((d, i) => (
                  <button key={i} onClick={() => setSelectedDate(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${d.getTime() === selectedDate.getTime() ? 'bg-zinc-900 text-white' : 'text-on-surface-variant hover:bg-zinc-100'}`}>
                    {getDateLabel(d)}
                  </button>
                ))}
              </div>
            </div>

            {/* Graph */}
            <div className="flex-1 p-4 flex flex-col min-h-[200px]">
              <div className="flex flex-wrap justify-between items-center mb-3 gap-2">
                <h4 className="text-sm font-bold text-on-surface">
                  Telemetry Insight
                  <span className="text-xs font-normal text-on-surface-variant ml-2">({getDateLabel(selectedDate)})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(GRAPH_FIELDS).map(([key, cfg]) => (
                    <button key={key} onClick={() => toggleGraph(key)}
                      className={`flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${activeGraphs[key] ? `${cfg.bg} ${cfg.border}` : 'bg-zinc-50 border-zinc-200 opacity-50'}`}>
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.color }}></span>
                      <span className="text-[9px] font-bold uppercase tracking-tighter">{cfg.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 flex gap-2 relative min-h-[120px]">
                <div className="flex flex-col justify-between text-[9px] text-on-surface-variant font-medium pr-1 py-0.5 shrink-0 h-full">
                  {['100', '75', '50', '25', '0'].map(v => <span key={v}>{v}</span>)}
                </div>
                <div className="flex-1 relative h-full">
                  <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                    {[0, 50, 100, 150, 200].map(y => (
                      <line key={y} stroke="#f4f4f5" strokeWidth="1" x1="0" x2="1000" y1={y} y2={y} />
                    ))}
                    {Object.entries(GRAPH_FIELDS).map(([key, cfg]) => {
                      if (!activeGraphs[key]) return null;
                      const pts = history[key] || [];
                      if (!pts.length) return null;
                      const path = toSvgPath(pts, cfg.maxVal, dayStart);
                      const areaPath = path ? `${path} V200 H0 Z` : '';
                      return (
                        <g key={key}>
                          {(key === 'moisture' || key === 'water' || key === 'rainfall') && areaPath && (
                            <path d={areaPath} fill={cfg.color} fillOpacity="0.08" />
                          )}
                          <path d={path} fill="none" stroke={cfg.color} strokeWidth="2" strokeLinecap="round" />
                        </g>
                      );
                    })}
                    {nowX != null && (
                      <g>
                        <line x1={nowX} x2={nowX} y1="0" y2="200" stroke="#24A159" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" />
                        <rect x={nowX - 18} y="2" width="36" height="14" rx="3" fill="#24A159" opacity="0.85" />
                        <text x={nowX} y="12" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">NOW</text>
                      </g>
                    )}
                    {!Object.values(history).some(h => h?.length > 0) && (
                      <text x="500" y="100" textAnchor="middle" fill="#d4d4d8" fontSize="13">No data for this date</text>
                    )}
                  </svg>
                </div>
              </div>

              <div className="flex justify-between mt-2 text-[9px] text-on-surface-variant font-medium pl-7">
                {['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'].map(t => (
                  <span key={t}>{t}</span>
                ))}
                <span className={isToday ? 'text-[#24A159] font-bold' : ''}>{isToday ? 'Now' : '24:00'}</span>
              </div>
            </div>

          </div>

        </div>
      </section>
    </main>
  );
}
