import React, { useState } from 'react';

export default function Irrigation() {
  const [irrigationAreas, setIrrigationAreas] = useState([
    { id: 1, name: 'Area 1 – Spinach Garden', status: 'idle', moisture: 42, duration: 15, lastWatered: '2 hours ago' },
    { id: 2, name: 'Area 2 – Tomato Section', status: 'idle', moisture: 58, duration: 20, lastWatered: '5 hours ago' },
    { id: 3, name: 'North Sector – Herb Beds', status: 'idle', moisture: 71, duration: 10, lastWatered: '1 hour ago' },
    { id: 4, name: 'Area 4 – Root Vegetables', status: 'idle', moisture: 35, duration: 25, lastWatered: '8 hours ago' },
  ]);

  const toggleIrrigation = (id) => {
    setIrrigationAreas(prev =>
      prev.map(area =>
        area.id === id
          ? { ...area, status: area.status === 'active' ? 'idle' : 'active' }
          : area
      )
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6">

      {/* Critical Moisture Alerts */}
      <div className="flex flex-col gap-2 mb-4">
        {irrigationAreas.filter(a => a.moisture < 40).map(area => (
          <div key={area.id} className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between text-red-700 text-sm animate-pulse">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">warning</span>
              <span><strong>{area.name}</strong> has critically low moisture ({area.moisture}%)</span>
            </div>
            <button 
              onClick={() => toggleIrrigation(area.id)}
              className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
            >
              Quick Water
            </button>
          </div>
        ))}
      </div>

      {/* Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Areas */}
        <div className="bg-[#24A159] text-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">Total Areas</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold">{irrigationAreas.length} <span className="text-base font-medium opacity-90 mx-1">Zones</span></h2>
            <p className="text-xs mt-1 opacity-80">Mapped irrigation sectors</p>
          </div>
        </div>

        {/* Active Now */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Active Now</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-sky-600">{irrigationAreas.filter(a => a.status === 'active').length} <span className="text-base font-medium text-on-surface-variant mx-1">Watering</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Currently running irrigation cycles</p>
          </div>
        </div>

        {/* Avg Moisture */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Avg Moisture</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">{Math.round(irrigationAreas.reduce((s, a) => s + a.moisture, 0) / irrigationAreas.length)}<span className="text-2xl">%</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Across all mapped zones</p>
          </div>
        </div>

        {/* Next Scheduled */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Next Scheduled</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">06:00 <span className="text-base font-medium text-on-surface-variant mx-1">AM</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Tomorrow morning cycle</p>
          </div>
        </div>
      </div>

      {/* Main Irrigation Control Card */}
      <div className="bg-white rounded-[20px] p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-sky-600 text-xl">water</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface tracking-tight">Irrigation Control</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">Manage watering schedules for mapped areas</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm">
              <span className="material-symbols-outlined text-sm">schedule</span>
              Schedule All
            </button>
            <button className="flex items-center gap-2 bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors">
              <span className="material-symbols-outlined text-sm">history</span>
              History
            </button>
          </div>
        </div>

        {/* Irrigation Area Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {irrigationAreas.map(area => (
            <div key={area.id} className={`rounded-2xl p-5 border transition-all ${area.status === 'active' ? 'bg-sky-50 border-sky-200 ring-2 ring-sky-300/40' : 'bg-surface-container-lowest border-zinc-100 hover:border-zinc-200'}`}>
              {/* Status dot + name */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-sm font-bold text-on-surface">{area.name}</h4>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${area.status === 'active' ? 'text-sky-600' : 'text-on-surface-variant'}`}>
                    {area.status === 'active' ? '● Watering…' : '○ Idle'}
                  </p>
                </div>
                <span className={`w-3 h-3 rounded-full mt-1 ${area.status === 'active' ? 'bg-sky-400 animate-pulse' : 'bg-zinc-200'}`}></span>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Moisture</span>
                  <span className={`text-xl font-semibold ${area.moisture < 40 ? 'text-red-500' : area.moisture < 60 ? 'text-amber-500' : 'text-[#24A159]'}`}>
                    {area.moisture}<span className="text-sm font-normal text-on-surface-variant">%</span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Duration</span>
                  <span className="text-xl font-semibold text-on-surface">{area.duration}<span className="text-sm font-normal text-on-surface-variant"> min</span></span>
                </div>
              </div>

              {/* Last watered info */}
              <div className="flex items-center text-[10px] text-on-surface-variant mb-4">
                <span className="material-symbols-outlined text-xs mr-1">schedule</span>
                Last watered: {area.lastWatered}
              </div>

              {/* Moisture Progress Bar */}
              <div className="w-full bg-surface-container-high rounded-full h-1.5 mb-4">
                <div
                  className={`h-1.5 rounded-full transition-all ${area.moisture < 40 ? 'bg-red-400' : area.moisture < 60 ? 'bg-amber-400' : 'bg-[#24A159]'}`}
                  style={{ width: `${area.moisture}%` }}
                ></div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => toggleIrrigation(area.id)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  area.status === 'active'
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                    : 'bg-primary text-white hover:bg-primary/90 shadow-sm'
                }`}
              >
                <span className="material-symbols-outlined text-sm">
                  {area.status === 'active' ? 'stop_circle' : 'water_drop'}
                </span>
                {area.status === 'active' ? 'Stop Watering' : 'Start Watering'}
              </button>
            </div>
          ))}
        </div>

        {/* Quick Summary Bar */}
        <div className="mt-5 bg-surface-container-low rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Total Areas</span>
              <p className="text-lg font-bold text-on-surface">{irrigationAreas.length}</p>
            </div>
            <div>
              <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Active Now</span>
              <p className="text-lg font-bold text-sky-600">{irrigationAreas.filter(a => a.status === 'active').length}</p>
            </div>
            <div>
              <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Avg Moisture</span>
              <p className="text-lg font-bold text-on-surface">{Math.round(irrigationAreas.reduce((s, a) => s + a.moisture, 0) / irrigationAreas.length)}%</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">info</span>
            Irrigation linked to map-defined sectors
          </div>
        </div>
      </div>

    </div>
  );
}
