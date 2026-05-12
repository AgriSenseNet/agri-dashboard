import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sky, Text } from '@react-three/drei';
import { useBackend } from '../context/BackendContext';

// ─── Static zone metadata ─────────────────────────────────────────────────────
const ZONE_DEFS = [
  {
    id: 0,
    label: 'Area 1',
    name: 'Spinach Garden',
    type: 'Greenhouse',
    crop: 'Spinach',
    area: '100 m²',
    color: '#0ea5e9',
    badgeClass: 'text-sky-600 bg-sky-50',
    scene: 'greenhouse',
    svg: { x: 40, y: 40, w: 320, h: 450 },
  },
  {
    id: 1,
    label: 'Area 2',
    name: 'Tomato Section',
    type: 'Open Bed',
    crop: 'Tomato',
    area: '150 m²',
    color: '#d97706',
    badgeClass: 'text-amber-600 bg-amber-50',
    scene: 'openbed',
    svg: { x: 400, y: 40, w: 270, h: 450 },
  },
  {
    id: 2,
    label: 'North Sector',
    name: 'Herb Beds',
    type: 'Raised Bed',
    crop: 'Herbs',
    area: '80 m²',
    color: '#8b5cf6',
    badgeClass: 'text-violet-600 bg-violet-50',
    scene: 'greenhouse',
    svg: { x: 710, y: 40, w: 260, h: 210 },
  },
  {
    id: 3,
    label: 'Area 4',
    name: 'Root Vegetables',
    type: 'Open Field',
    crop: 'Root Veg.',
    area: '90 m²',
    color: '#ef4444',
    badgeClass: 'text-red-600 bg-red-50',
    scene: 'openbed',
    svg: { x: 710, y: 285, w: 260, h: 205 },
  },
];

const FALLBACK = [
  { temperature: 24, humidity: 82, soil_moisture: 65, pressure: 1013, water_level: 40, rainfall: 0 },
  { temperature: 27, humidity: 75, soil_moisture: 58, pressure: 1012, water_level: 35, rainfall: 0 },
  { temperature: 22, humidity: 88, soil_moisture: 71, pressure: 1014, water_level: 50, rainfall: 2 },
  { temperature: 25, humidity: 70, soil_moisture: 35, pressure: 1011, water_level: 20, rainfall: 0 },
];

// ─── 3D Billboard ─────────────────────────────────────────────────────────────
function Billboard({ text, position, color }) {
  const ref = useRef();
  useFrame(({ camera }) => {
    if (ref.current) ref.current.quaternion.copy(camera.quaternion);
  });
  return (
    <group position={position} ref={ref}>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[6.5, 0.85]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.88} />
      </mesh>
      <Text fontSize={0.38} color={color} anchorX="center" anchorY="middle">
        {text}
      </Text>
    </group>
  );
}

// ─── Greenhouse 3D scene ──────────────────────────────────────────────────────
function GreenhouseScene({ r }) {
  return (
    <group>
      <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#3d6b45" />
      </mesh>

      {/* Frame */}
      <Box args={[12, 0.2, 0.2]} position={[0, 4, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12, 0.2, 0.2]} position={[0, 4, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      {[[-6, 4], [6, 4], [-6, -4], [6, -4]].map(([px, pz], i) => (
        <Box key={i} args={[0.2, 4, 0.2]} position={[px, 2, pz]}><meshStandardMaterial color="#d1d5db" /></Box>
      ))}
      <Box args={[12, 0.2, 0.2]} position={[0, 6, 0]}><meshStandardMaterial color="#d1d5db" /></Box>

      {/* Glass */}
      <Box args={[12.2, 4.2, 8.2]} position={[0, 2, 0]}>
        <meshStandardMaterial color="#a5f3fc" transparent opacity={0.18} />
      </Box>

      {/* Plants */}
      {[2, -2].map((z) =>
        [-4, -2, 0, 2, 4].map((x, i) => (
          <group key={`${z}-${i}`} position={[x, 0.5, z]}>
            <Cylinder args={[0.1, 0.1, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#22c55e" /></Cylinder>
            <Box args={[0.65, 0.65, 0.65]} position={[0, 2, 0]}><meshStandardMaterial color="#15803d" /></Box>
            <mesh position={[0.35, 1.5, 0.2]}><sphereGeometry args={[0.13]} /><meshStandardMaterial color="#ef4444" /></mesh>
          </group>
        ))
      )}

      {/* Billboards */}
      <group position={[0, 8, 0]}>
        <Billboard text={`Temp: ${r?.temperature ?? '--'}°C`} position={[0, 1.6, 0]} color="#ef4444" />
        <Billboard text={`Soil Moisture: ${r?.soil_moisture ?? '--'}%`} position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text={`Humidity: ${r?.humidity ?? '--'}%`} position={[0, -0.6, 0]} color="#f97316" />
        <Billboard text={`Pressure: ${r?.pressure ?? '--'} hPa`} position={[0, -1.7, 0]} color="#8b5cf6" />
      </group>
    </group>
  );
}

// ─── Open-bed 3D scene ────────────────────────────────────────────────────────
function OpenBedScene({ r }) {
  return (
    <group>
      <Sky distance={450000} sunPosition={[10, 5, 10]} inclination={0.2} azimuth={0.25} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <planeGeometry args={[25, 25]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {[-6, -2, 2, 6].map((z, j) => (
        <group key={j}>
          <Box args={[18, 0.8, 1.5]} position={[0, -0.1, z]}><meshStandardMaterial color="#4a3018" /></Box>
          {[-8, -5, -2, 1, 4, 7].map((x, i) => (
            <group key={i} position={[x, 0.3, z]}>
              <Cylinder args={[0.1, 0.1, 1.5]} position={[0, 0.75, 0]}><meshStandardMaterial color="#16a34a" /></Cylinder>
              <Box args={[1.2, 0.8, 1.2]} position={[0, 1.2, 0]}><meshStandardMaterial color="#15803d" /></Box>
              <mesh position={[0.5, 0.8, 0.5]} rotation={[0, 0, Math.PI / 4]}>
                <cylinderGeometry args={[0.02, 0.08, 0.3]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <group position={[0, 6.5, 0]}>
        <Billboard text={`Temp: ${r?.temperature ?? '--'}°C`} position={[0, 1.6, 0]} color="#ef4444" />
        <Billboard text={`Soil Moisture: ${r?.soil_moisture ?? '--'}%`} position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text={`Humidity: ${r?.humidity ?? '--'}%`} position={[0, -0.6, 0]} color="#f97316" />
        <Billboard text={`Water Level: ${r?.water_level ?? '--'} cm`} position={[0, -1.7, 0]} color="#0ea5e9" />
      </group>
    </group>
  );
}

// ─── Sensor card grid ─────────────────────────────────────────────────────────
const SENSOR_FIELDS = [
  { key: 'temperature',  label: 'Temperature',  unit: '°C',  icon: 'thermostat',          iconCls: 'text-red-500',    bgCls: 'bg-red-50'    },
  { key: 'humidity',     label: 'Humidity',     unit: '%',   icon: 'humidity_percentage',  iconCls: 'text-orange-500', bgCls: 'bg-orange-50' },
  { key: 'soil_moisture',label: 'Soil Moisture',unit: '%',   icon: 'water_drop',           iconCls: 'text-blue-500',   bgCls: 'bg-blue-50'   },
  { key: 'pressure',     label: 'Pressure',     unit: 'hPa', icon: 'speed',                iconCls: 'text-violet-500', bgCls: 'bg-violet-50' },
  { key: 'water_level',  label: 'Water Level',  unit: 'cm',  icon: 'water',                iconCls: 'text-sky-500',    bgCls: 'bg-sky-50'    },
  { key: 'rainfall',     label: 'Rainfall',     unit: 'mm',  icon: 'rainy',                iconCls: 'text-teal-500',   bgCls: 'bg-teal-50'   },
];

// ─── Telemetry data helpers ───────────────────────────────────────────────────
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h >>> 0;
}

function genSeries(zoneIdx, iso, metric) {
  const ranges = { moisture: [35, 88], temperature: [16, 38], humidity: [50, 95] };
  const [lo, hi] = ranges[metric];
  let s = hashStr(`${zoneIdx}|${iso}|${metric}`);
  const next = () => {
    s = (Math.imul(s ^ (s >>> 15), 0x1 | s) ^ (s + Math.imul(s ^ (s >>> 7), 0x61 | s))) >>> 0;
    return s / 4294967296;
  };
  let v = lo + next() * (hi - lo);
  return Array.from({ length: 24 }, () => {
    v = Math.max(lo, Math.min(hi, v + (next() - 0.48) * (hi - lo) * 0.14));
    return v;
  });
}

function toSvgPts(data, lo, hi, vw = 1000, vh = 200) {
  return data.map((v, i) => [
    (i / (data.length - 1)) * vw,
    vh - ((v - lo) / (hi - lo)) * vh,
  ]);
}

function toLine(data, lo, hi) {
  return toSvgPts(data, lo, hi)
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
}

function toArea(data, lo, hi) {
  return `${toLine(data, lo, hi)} V200 H0 Z`;
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function ZoneView() {
  const { zones, connected, deviceStatusByZone } = useBackend();
  const [activeIdx, setActiveIdx] = useState(0);
  const [is3D, setIs3D] = useState(false);
  const containerRef = useRef(null);

  const getDeviceTone = (zoneKey) => {
    const status = deviceStatusByZone[zoneKey]?.status;
    if (status === 'online') return { dot: 'bg-green-500', fill: '#22c55e', label: 'Online' };
    if (status === 'offline') return { dot: 'bg-red-500', fill: '#ef4444', label: 'Offline' };
    return { dot: 'bg-zinc-300', fill: '#a1a1aa', label: 'Unknown' };
  };

  // Merge live zone data with static metadata by sorted index
  const mergedZones = useMemo(() => {
    const sorted = [...(zones || [])].sort((a, b) =>
      String(a.zone).localeCompare(String(b.zone))
    );
    return ZONE_DEFS.map((def, i) => ({
      ...def,
      readings: sorted[i] ?? FALLBACK[i],
    }));
  }, [zones]);

  const active = mergedZones[activeIdx];
  const r = active.readings;

  // ── Date selection ──
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [selectedDate, setSelectedDate] = useState(today);

  const pastDates = useMemo(() => {
    const base = new Date(today);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(base);
      d.setDate(d.getDate() - (13 - i));
      const iso = d.toISOString().slice(0, 10);
      return {
        iso,
        label: iso === today
          ? 'Today'
          : `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`,
      };
    });
  }, [today]);

  // ── Telemetry series (deterministic per zone + date) ──
  const telemetry = useMemo(() => ({
    moisture:    genSeries(activeIdx, selectedDate, 'moisture'),
    temperature: genSeries(activeIdx, selectedDate, 'temperature'),
    humidity:    genSeries(activeIdx, selectedDate, 'humidity'),
  }), [activeIdx, selectedDate]);

  const selectZone = (idx) => {
    setActiveIdx(idx);
    setIs3D(true);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <main className="flex flex-col lg:flex-row w-full pt-16 lg:pl-20" style={{ height: '100vh' }}>

      {/* ── Left Sidebar: Zone list ─────────────────────────────────────────── */}
      <aside
        className="w-full lg:w-80 xl:w-96 flex flex-col border-r border-zinc-200 bg-white shrink-0 overflow-y-auto"
        style={{ height: 'calc(100vh - 64px)' }}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-on-surface tracking-tight">Zone Overview</h2>
          <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-zinc-400'}`} />
            {connected ? 'Live sensor data' : 'Offline — showing fallback values'}
          </p>
        </div>

        {/* Zone cards */}
        <div className="p-4 flex flex-col gap-3">
          {mergedZones.map((z, idx) => {
            const isActive = activeIdx === idx;
            const rz = z.readings;
            const zoneKey = rz?.zone || `zone${idx + 1}`;
            const deviceTone = getDeviceTone(zoneKey);
            return (
              <button
                key={z.id}
                onClick={() => selectZone(idx)}
                className={`w-full text-left rounded-[16px] p-4 border transition-all ${
                  isActive ? 'shadow-md' : 'border-zinc-100 bg-zinc-50/60 hover:bg-white hover:border-zinc-200'
                }`}
                style={isActive ? { borderWidth: 2, borderColor: z.color, background: `${z.color}0d` } : {}}
              >
                {/* Zone title row */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-sm text-on-surface leading-tight">{z.name}</p>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded mt-1 inline-block ${z.badgeClass}`}>
                      {z.type}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-on-surface-variant">{z.label}</span>
                    <span className={`w-2 h-2 rounded-full ${deviceTone.dot}`} />
                  </div>
                </div>

                {/* Mini sensor pills */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { icon: 'thermostat',         val: rz?.temperature   ?? '--', unit: '°C', cls: 'text-red-500'    },
                    { icon: 'water_drop',          val: rz?.soil_moisture ?? '--', unit: '%',  cls: 'text-blue-500'   },
                    { icon: 'humidity_percentage', val: rz?.humidity      ?? '--', unit: '%',  cls: 'text-orange-400' },
                  ].map(({ icon, val, unit, cls }) => (
                    <div key={icon} className="flex flex-col items-center bg-white rounded-lg py-2 border border-zinc-100">
                      <span className={`material-symbols-outlined text-sm ${cls}`}>{icon}</span>
                      <span className="text-xs font-bold text-on-surface mt-0.5">{val}{unit}</span>
                    </div>
                  ))}
                </div>

                {/* Crop + area footer */}
                <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[10px] text-on-surface-variant">
                    Crop: <span className="font-bold text-on-surface">{z.crop}</span>
                  </span>
                  <span className="text-[10px] font-medium text-on-surface-variant">{z.area}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────────────────────── */}
      <div
        className="flex-1 flex flex-col overflow-y-auto bg-surface-container-low"
        style={{ height: 'calc(100vh - 64px)' }}
      >

        {/* ── 2D / 3D view ── */}
        <div
          ref={containerRef}
          className="relative shrink-0 bg-[#eae6de]"
          style={{ height: '52vh', minHeight: '340px' }}
        >
          {/* Controls — top-left */}
          <div className="absolute left-4 top-4 z-10 flex gap-2">
            <button
              onClick={() => setIs3D(v => !v)}
              className="bg-white/90 backdrop-blur-sm shadow-md rounded-xl px-4 py-2 text-sm font-bold text-on-surface hover:bg-white transition-colors"
            >
              {is3D ? '← 2D Map' : '3D View →'}
            </button>
          </div>

          {/* Controls — top-right */}
          <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
            <button
              onClick={toggleFullscreen}
              className="bg-white/90 backdrop-blur-sm shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface"
            >
              <span className="material-symbols-outlined text-xl">fullscreen</span>
            </button>
            {is3D && (
              <button
                onClick={() => { setIs3D(false); setTimeout(() => setIs3D(true), 16); }}
                className="bg-white/90 backdrop-blur-sm shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface"
              >
                <span className="material-symbols-outlined text-xl">refresh</span>
              </button>
            )}
          </div>

          {/* Active zone label — bottom-left */}
          <div className="absolute left-4 bottom-4 z-10 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-md">
            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Viewing</p>
            <p className="text-sm font-bold text-on-surface">
              {active.name}
              <span className="text-on-surface-variant font-normal ml-1">· {active.label}</span>
            </p>
          </div>

          {/* View area */}
          <div className="absolute inset-0">
            {!is3D ? (
              /* 2D SVG Farm Map */
              <div className="w-full h-full flex items-center justify-center p-6">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 1000 530"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <defs>
                    <pattern id="zv-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d4d4d8" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="1000" height="530" fill="url(#zv-grid)" />
                  {/* Paths / roads */}
                  <rect x="370" y="0" width="20" height="530" fill="#e2ddd5" />
                  <rect x="690" y="0" width="20" height="530" fill="#e2ddd5" />
                  <rect x="710" y="258" width="260" height="20" fill="#e2ddd5" />

                  {mergedZones.map((z, idx) => {
                    const { x, y, w, h } = z.svg;
                    const isActive = activeIdx === idx;
                    const cx = x + w / 2;
                    const cy = y + h / 2;
                    const zoneKey = z.readings?.zone || `zone${idx + 1}`;
                    const deviceTone = getDeviceTone(zoneKey);
                    return (
                      <g key={z.id} onClick={() => selectZone(idx)} style={{ cursor: 'pointer' }}>
                        {/* Zone fill */}
                        <rect
                          x={x} y={y} width={w} height={h}
                          fill={isActive ? `${z.color}1a` : '#f4f4f5'}
                          stroke={z.color}
                          strokeWidth={isActive ? 3.5 : 1.5}
                          rx="10"
                        />
                        {/* Live indicator dot */}
                        <circle cx={x + 16} cy={y + 16} r="7" fill={deviceTone.fill} />
                        {/* Label card */}
                        <rect x={cx - 68} y={cy - 26} width="136" height="52" rx="10"
                          fill="white" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.12))' }} />
                        <text x={cx} y={cy - 5} textAnchor="middle" dominantBaseline="middle"
                          fill={z.color} fontWeight="bold" fontSize="17">{z.label}</text>
                        <text x={cx} y={cy + 14} textAnchor="middle"
                          fill="#71717a" fontSize="12">{z.name}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              /* Three.js 3D Scene */
              <Canvas camera={{ position: [0, 8, 14], fov: 50 }} style={{ width: '100%', height: '100%' }}>
                <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
                {active.scene === 'greenhouse'
                  ? <GreenhouseScene r={r} />
                  : <OpenBedScene r={r} />
                }
              </Canvas>
            )}
          </div>
        </div>

        {/* ── Date calendar bar ── */}
        <div className="bg-white border-t border-zinc-200 px-4 py-2.5 flex items-center gap-2 shrink-0">
          {/* Native date picker trigger */}
          <label className="p-1.5 hover:bg-surface-container-high rounded-lg cursor-pointer flex items-center justify-center shrink-0 relative" title="Pick a date">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">calendar_today</span>
            <input
              type="date"
              max={today}
              className="absolute opacity-0 w-0 h-0"
              onChange={(e) => { if (e.target.value) setSelectedDate(e.target.value); }}
            />
          </label>

          {/* Scrollable date chips */}
          <div className="flex items-center gap-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {pastDates.map((d) => (
              <button
                key={d.iso}
                onClick={() => setSelectedDate(d.iso)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  selectedDate === d.iso
                    ? 'bg-zinc-900 text-white'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Sensor reading cards ── */}
        <div className="bg-white border-t border-zinc-100 p-5 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-on-surface">
                {active.name}
                <span className="text-on-surface-variant font-normal ml-2 text-sm">— Live Readings</span>
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {active.label} · {active.type} · {active.crop}
                {r?.last_updated ? ` · ${r.last_updated}` : ''}
              </p>
            </div>
            <span
              className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide"
              style={{ background: `${active.color}18`, color: active.color }}
            >
              {active.area}
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {SENSOR_FIELDS.map(({ key, label, unit, icon, iconCls, bgCls }) => (
              <div key={key} className="bg-zinc-50 rounded-xl p-3 flex flex-col gap-2 border border-zinc-100">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${bgCls}`}>
                  <span className={`material-symbols-outlined text-lg ${iconCls}`}>{icon}</span>
                </div>
                <div>
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xl font-bold text-on-surface">{r?.[key] ?? '--'}</span>
                    <span className="text-[10px] text-on-surface-variant ml-0.5">{unit}</span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-0.5 leading-tight">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Telemetry chart ── */}
        <div className="bg-white border-t border-zinc-100 p-5 flex-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-on-surface">
              Telemetry — {active.name}
              <span className="text-on-surface-variant font-normal ml-2">
                {selectedDate === today ? 'Today' : selectedDate}
              </span>
            </h3>
            <div className="flex gap-2 flex-wrap">
              {[
                { label: 'Soil Moisture', dot: 'bg-primary' },
                { label: 'Temperature',   dot: 'bg-red-400'    },
                { label: 'Humidity',       dot: 'bg-orange-400' },
              ].map(({ label, dot }) => (
                <div key={label} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high">
                  <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                  <span className="text-[10px] font-bold uppercase tracking-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3" style={{ height: '120px' }}>
            <div className="flex flex-col justify-between text-[10px] text-on-surface-variant font-medium pr-1 py-1 shrink-0">
              <span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>
            </div>
            <div className="flex-1 relative h-full">
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                {[0, 50, 100, 150, 200].map(y => (
                  <line key={y} className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1={y} y2={y} />
                ))}
                {/* Soil moisture area + line */}
                <path d={toArea(telemetry.moisture, 35, 88)} fill="rgba(0,106,54,0.08)" />
                <path d={toLine(telemetry.moisture, 35, 88)}
                  fill="none" className="stroke-primary stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round" />
                {/* Temperature */}
                <path d={toLine(telemetry.temperature, 16, 38)}
                  fill="none" className="stroke-red-400 stroke-2" strokeLinecap="round" strokeLinejoin="round" />
                {/* Humidity */}
                <path d={toLine(telemetry.humidity, 50, 95)}
                  fill="none" className="stroke-orange-400 stroke-2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 4" />
              </svg>
            </div>
          </div>

          <div className="flex justify-between mt-2 text-[10px] text-on-surface-variant font-medium pl-7">
            {['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'].map(t => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
