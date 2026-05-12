import React, { useMemo, useState } from 'react';
import { useBackend } from '../context/BackendContext';

// Visual-only metadata (zone type + image). Crop type and other dynamic field
// metadata come from the backend `fields` table via BackendContext.
const ZONE_VISUALS = {
  zone1: { type: 'GREENHOUSE', image: '/zone1-greenhouse.webp' },
  zone2: { type: 'OPEN FIELD', image: '/zone2-tomato.webp' },
};

const fmtZone = (id) => id ? id.replace(/^zone(\d+)$/i, 'Zone $1') : 'Zone';

const buildMeta = (zoneId, fieldMeta) => {
  const visual = ZONE_VISUALS[zoneId] || { type: 'FIELD', image: null };
  return {
    label: fmtZone(zoneId),
    type: visual.type,
    image: visual.image,
    crop: fieldMeta?.crop_type || '—',
    soil_ph: fieldMeta?.soil_ph,
    field_capacity_vwc: fieldMeta?.field_capacity_vwc,
    planting_date: fieldMeta?.planting_date,
  };
};

const luxLabel = (v) => {
  if (v == null) return '—';
  if (v > 50000) return 'Bright';
  if (v > 10000) return 'Sunny';
  if (v > 1000)  return 'Cloudy';
  return 'Dim';
};

const fmt0 = (v, unit = '') => v != null ? `${Number(v).toFixed(0)}${unit}` : '—';

const relTime = (iso) => {
  if (!iso) return '—';
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5)  return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const SENSOR_DEFS = [
  { key: 'soil_temperature', label: 'Soil Temperature', icon: 'thermostat',        color: 'text-orange-500',  unit: '°C'  },
  { key: 'temperature',      label: 'Temperature',      icon: 'device_thermostat', color: 'text-red-400',     unit: '°C'  },
  { key: 'humidity',         label: 'Humidity',         icon: 'water_drop',        color: 'text-sky-500',     unit: '%'   },
  { key: 'soil_moisture',    label: 'Soil Moisture',    icon: 'grass',             color: 'text-emerald-600', unit: '%'   },
  { key: 'water_level',      label: 'Water Level',      icon: 'water',             color: 'text-blue-500',    unit: 'cm'  },
  { key: 'pressure',         label: 'Pressure',         icon: 'compress',          color: 'text-violet-500',  unit: 'hPa' },
  { key: 'lux',              label: 'Light (Lux)',       icon: 'wb_sunny',          color: 'text-amber-400',   unit: 'lx'  },
  { key: 'rainfall',         label: 'Rainfall',         icon: 'rainy',             color: 'text-cyan-500',    unit: 'mm'  },
];

const signalQuality = (networkState) => {
  // Use best available signal: prefer gprs_signal_dbm, then wifi_signal_dbm
  const dbm = networkState?.gprs_signal_dbm ?? networkState?.wifi_signal_dbm;
  const type = networkState?.gprs_signal_dbm != null ? '2G/GPRS' : networkState?.wifi_signal_dbm != null ? 'Wi-Fi' : null;
  if (dbm == null) return { pct: 0, label: 'No data', dbm: null, type: null };
  // dBm to quality: -50 or better = excellent, -70 = good, -85 = fair, worse = weak
  let pct, label;
  if (dbm >= -50)      { pct = 95; label = 'Excellent'; }
  else if (dbm >= -70) { pct = 80; label = 'Good'; }
  else if (dbm >= -85) { pct = 60; label = 'Fair'; }
  else                 { pct = 35; label = 'Weak'; }
  return { pct, label, dbm, type };
};

export default function Sensors() {
  const { zones, irrigationZones, connected, deviceStatusByZone, networkByZone, fieldsByZone } = useBackend();
  const zoneList = useMemo(() => (zones || []).slice().sort((a, b) => String(a.zone).localeCompare(String(b.zone))), [zones]);
  const [activeZone, setActiveZone] = useState(() => zoneList?.[0]?.zone || null);
  const activeData = useMemo(() => zoneList.find(z => z.zone === activeZone) || zoneList[0], [zoneList, activeZone]);
  const activeDeviceStatus = activeData?.zone ? deviceStatusByZone[activeData.zone] : null;
  const onlineCount = useMemo(
    () => zoneList.filter(zone => deviceStatusByZone[zone.zone]?.status === 'online').length,
    [zoneList, deviceStatusByZone]
  );

  const getDeviceTone = (status) => {
    if (status?.status === 'online') return { dot: 'bg-[#24A159]', text: 'text-[#24A159]', label: 'Online' };
    if (status?.status === 'offline') return { dot: 'bg-red-500', text: 'text-red-500', label: 'Offline' };
    return { dot: 'bg-zinc-300', text: 'text-zinc-500', label: 'Unknown' };
  };

  const sig = signalQuality(activeData?.zone ? networkByZone[activeData.zone] : null);

  const activeIrrZone = useMemo(() => {
    const num = parseInt(activeData?.zone?.replace(/\D/g, ''), 10);
    return (irrigationZones || []).find(z => z.id === num);
  }, [activeData, irrigationZones]);
  const irrActive = activeIrrZone?.status === 'active';

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6 font-['Inter']">
      
      {/* Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Devices */}
        <div className="bg-[#24A159] text-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-[#24A159]">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">Total Devices</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold">{zoneList.length} <span className="text-base font-medium opacity-90 mx-1">Zones</span></h2>
            <p className="text-xs mt-1 opacity-80">Monitoring soil and environment in real time</p>
          </div>
        </div>

        {/* Device Status */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Device Status</p>
          <div className="mt-4">
            <h2 className={`text-3xl font-bold ${getDeviceTone(activeDeviceStatus).text}`}>{getDeviceTone(activeDeviceStatus).label}</h2>
            <p className="text-xs mt-1 text-on-surface-variant">{onlineCount}/{zoneList.length || 0} zones reporting online · socket {connected ? 'connected' : 'offline'}</p>
          </div>
        </div>

        {/* Signal Quality — active zone */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Signal Quality</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">
              {sig.pct}<span className="text-2xl">%</span>
              <span className="text-base font-medium text-on-surface-variant mx-1">{sig.label}</span>
            </h2>
            <p className="text-xs mt-1 text-on-surface-variant">
              {activeData?.zone
                ? sig.type
                  ? `${fmtZone(activeData.zone)} · ${sig.type} · ${sig.dbm} dBm`
                  : `${fmtZone(activeData.zone)} · no signal data`
                : 'No zone selected'}
            </p>
          </div>
        </div>

        {/* Irrigation Status — active zone */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Irrigation</p>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${irrActive ? 'bg-[#24A159] animate-pulse' : 'bg-zinc-300'}`}></span>
              <h2 className={`text-3xl font-bold ${irrActive ? 'text-[#24A159]' : 'text-on-surface'}`}>
                {activeIrrZone ? (irrActive ? 'Active' : 'Idle') : '—'}
              </h2>
            </div>
            <p className="text-xs mt-1 text-on-surface-variant">
              {activeData?.zone ? `${fmtZone(activeData.zone)} irrigation state` : 'No zone selected'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Zone List */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-bold text-on-surface">Zones</h3>
          </div>

          {/* Zone Cards */}
          <div className="flex flex-col gap-4">
            {zoneList.map(z => {
              const meta = buildMeta(z.zone, fieldsByZone?.[z.zone]);
              const isActive = activeZone === z.zone;
              const deviceTone = getDeviceTone(deviceStatusByZone[z.zone]);
              const zoneNum = parseInt(z.zone?.replace(/\D/g, ''), 10);
              const irrZone = (irrigationZones || []).find(iz => iz.id === zoneNum);
              const zoneIrrActive = irrZone?.status === 'active';
              return (
                <div
                  key={z.zone}
                  onClick={() => setActiveZone(z.zone)}
                  className={`rounded-[20px] p-5 cursor-pointer transition-all border ${isActive ? 'bg-[#24A159] border-[#24A159] shadow-md' : 'bg-white border-zinc-100 shadow-sm hover:border-zinc-200'}`}
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className={`text-lg font-bold ${isActive ? 'text-white' : 'text-on-surface'}`}>{meta.label}</h4>
                      <span className={`text-xs font-bold tracking-widest ${isActive ? 'text-white/70' : 'text-[#24A159]'}`}>{meta.type}</span>
                    </div>
                    <button className={`transition-colors ${isActive ? 'text-white/60 hover:text-white' : 'text-on-surface-variant hover:text-on-surface'}`} onClick={e => e.stopPropagation()}>
                      <span className="material-symbols-outlined text-lg">more_horiz</span>
                    </button>
                  </div>

                  {/* Crop + Soil pH (from fields table) */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? 'text-white/60' : 'text-on-surface-variant'}`}>Crop</p>
                      <p className={`text-sm font-bold mt-0.5 ${isActive ? 'text-white' : 'text-on-surface'}`}>{meta.crop}</p>
                    </div>
                    <div>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? 'text-white/60' : 'text-on-surface-variant'}`}>Soil pH</p>
                      <p className={`text-sm font-bold mt-0.5 ${isActive ? 'text-white' : 'text-on-surface'}`}>
                        {meta.soil_ph != null ? Number(meta.soil_ph).toFixed(1) : '—'}
                      </p>
                    </div>
                  </div>

                  {/* Device Status + Irrigation Status */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${isActive ? 'text-white/60' : 'text-on-surface-variant'}`}>Device Status</p>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : deviceTone.dot}`}></span>
                        <span className={`text-sm font-semibold ${isActive ? 'text-white' : deviceTone.text}`}>
                          {deviceTone.label}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${isActive ? 'text-white/60' : 'text-on-surface-variant'}`}>Irrigation</p>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${zoneIrrActive ? (isActive ? 'bg-white animate-pulse' : 'bg-[#24A159] animate-pulse') : (isActive ? 'bg-white/40' : 'bg-zinc-300')}`}></span>
                        <span className={`text-sm font-semibold ${zoneIrrActive ? (isActive ? 'text-white' : 'text-[#24A159]') : (isActive ? 'text-white/70' : 'text-zinc-400')}`}>
                          {irrZone ? (zoneIrrActive ? 'Active' : 'Idle') : '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Microclimate */}
                  <div>
                    <p className={`text-[10px] font-semibold uppercase tracking-wider mb-2 ${isActive ? 'text-white/60' : 'text-on-surface-variant'}`}>Microclimate</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      <div className={`rounded-xl p-2 flex flex-col items-center gap-1 border ${isActive ? 'bg-white/15 border-white/20' : 'bg-zinc-50 border-zinc-100'}`}>
                        <span className="material-symbols-outlined text-amber-400 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
                        <span className={`text-[10px] font-semibold text-center leading-tight ${isActive ? 'text-white' : 'text-on-surface'}`}>{luxLabel(z.lux)}</span>
                      </div>
                      <div className={`rounded-xl p-2 flex flex-col items-center gap-1 border ${isActive ? 'bg-white/15 border-white/20' : 'bg-zinc-50 border-zinc-100'}`}>
                        <span className="material-symbols-outlined text-red-400 text-xl">device_thermostat</span>
                        <span className={`text-[10px] font-semibold ${isActive ? 'text-white' : 'text-on-surface'}`}>{fmt0(z.temperature, '°C')}</span>
                      </div>
                      <div className={`rounded-xl p-2 flex flex-col items-center gap-1 border ${isActive ? 'bg-white/15 border-white/20' : 'bg-zinc-50 border-zinc-100'}`}>
                        <span className={`material-symbols-outlined text-xl ${isActive ? 'text-white/80' : 'text-sky-500'}`} style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                        <span className={`text-[10px] font-semibold ${isActive ? 'text-white' : 'text-on-surface'}`}>{fmt0(z.humidity, '%')}</span>
                      </div>
                      <div className={`rounded-xl p-2 flex flex-col items-center gap-1 border ${isActive ? 'bg-white/15 border-white/20' : 'bg-zinc-50 border-zinc-100'}`}>
                        <span className={`material-symbols-outlined text-xl ${isActive ? 'text-white/80' : 'text-emerald-600'}`}>grass</span>
                        <span className={`text-[10px] font-semibold ${isActive ? 'text-white' : 'text-on-surface'}`}>{fmt0(z.soil_moisture, '%')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Node Details */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-[20px] border border-zinc-100 shadow-sm overflow-hidden flex flex-col">
          
          {/* Header */}
          <div className="p-5 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="text-xl font-bold text-on-surface">{fmtZone(activeData?.zone)} Overview</h3>
            <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors border border-zinc-200">
              <span className="material-symbols-outlined text-sm text-on-surface-variant">more_horiz</span>
            </button>
          </div>

          {/* Zone Field Image */}
          {(() => {
            const meta = buildMeta(activeData?.zone, fieldsByZone?.[activeData?.zone]);
            const deviceTone = getDeviceTone(activeDeviceStatus);
            return (
              <div className="w-full h-[300px] relative border-b border-zinc-100 overflow-hidden bg-zinc-100">
                {meta.image ? (
                  <img
                    src={meta.image}
                    alt={meta.label}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-green-50 to-emerald-100/50" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm border border-white/40">
                  <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle ${deviceTone.dot}`}></span>
                  <span className={deviceTone.label === 'Online' ? 'text-emerald-800' : deviceTone.label === 'Offline' ? 'text-red-700' : 'text-zinc-600'}>
                    {deviceTone.label === 'Online' ? 'Online • Device available' : deviceTone.label === 'Offline' ? 'Offline • Device unavailable' : 'Unknown • No device status yet'}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4">
                  <p className="text-white font-bold text-sm drop-shadow">{meta.label}</p>
                  <p className="text-white/80 text-xs drop-shadow">{meta.type}{meta.crop && meta.crop !== '—' ? ` · ${meta.crop}` : ''}</p>
                </div>
              </div>
            );
          })()}

          <div className="p-6 flex-1 flex flex-col">
            <div className="mb-4">
              <h4 className="font-bold text-on-surface mb-1">Attached Sensors Data</h4>
              <p className="text-xs text-on-surface-variant">Real-time readings from {fmtZone(activeData?.zone)}</p>
            </div>
            
            {/* Sensor Details Grid — only renders sensors present in active zone data */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {SENSOR_DEFS.filter(s => activeData?.[s.key] != null).map(s => (
                <div key={s.key} className="bg-zinc-50 rounded-xl px-3 py-2.5 border border-zinc-100 flex items-center gap-3 relative overflow-hidden group">
                  <span className={`material-symbols-outlined text-2xl shrink-0 ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                  <div className="min-w-0">
                    <div className={`text-base font-bold ${s.color} leading-none`}>
                      {Number(activeData[s.key]).toFixed(s.unit === 'hPa' ? 1 : s.unit === 'lx' ? 0 : 1)}
                      <span className="text-[10px] font-semibold text-zinc-400 ml-0.5">{s.unit}</span>
                    </div>
                    <div className="text-[11px] font-medium text-on-surface-variant mt-0.5 truncate">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {activeData?.last_updated && (
              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-on-surface-variant">schedule</span>
                <span className="text-xs text-on-surface-variant">Last updated <span className="font-semibold text-on-surface">{relTime(activeData.last_updated)}</span></span>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
