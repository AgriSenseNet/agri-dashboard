import React, { useState } from 'react';

export default function Irrigation() {
  // CHANGE 1: Added baselineMoisture to each zone
  const [irrigationAreas, setIrrigationAreas] = useState([
    { id: 1, name: 'Area 1 – Spinach Garden', status: 'idle', moisture: 42, duration: 15, lastWatered: '2 hours ago', baselineMoisture: 42 },
    { id: 2, name: 'Area 2 – Tomato Section', status: 'idle', moisture: 58, duration: 20, lastWatered: '5 hours ago', baselineMoisture: 58 },
    { id: 3, name: 'North Sector – Herb Beds', status: 'idle', moisture: 71, duration: 10, lastWatered: '1 hour ago', baselineMoisture: 71 },
    { id: 4, name: 'Area 4 – Root Vegetables', status: 'idle', moisture: 35, duration: 25, lastWatered: '8 hours ago', baselineMoisture: 35 },
  ]);

  const [schedules, setSchedules] = useState([
    { id: 1, time: "06:00", zones: "All Zones", days: ["Mon", "Wed", "Fri"] }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [waterLog, setWaterLog] = useState([
    { id: 1, zone: 'Area 2 – Tomato Section', startTime: '08:30 AM', duration: 20, date: 'Today' },
    { id: 2, zone: 'North Sector – Herb Beds', startTime: '06:00 AM', duration: 10, date: 'Today' },
    { id: 3, zone: 'Area 1 – Spinach Garden', startTime: '06:45 PM', duration: 15, date: 'Yesterday' },
    { id: 4, zone: 'Area 4 – Root Vegetables', startTime: '12:15 PM', duration: 25, date: 'Yesterday' }
  ]);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeTimers, setActiveTimers] = useState({});
  // CHANGE 2: New state to track moisture rise intervals
  const [moistureIntervals, setMoistureIntervals] = useState({});

  const updateDuration = (id, newDuration) => {
    setIrrigationAreas(prev =>
      prev.map(area => area.id === id ? { ...area, duration: parseInt(newDuration) || 0 } : area)
    );
  };

  const getNextSchedule = () => {
    if (schedules.length === 0) return "None";
    return [...schedules].sort((a, b) => a.time.localeCompare(b.time))[0].time;
  };

  const formatScheduleTime = (time) => {
    if (!time || time === "None") return "None";
    const [h, m] = time.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // CHANGE 3: New helper — slowly decays moisture back to baseline after watering stops
  const startMoistureDecay = (id, baseline) => {
    const decayInterval = setInterval(() => {
      setIrrigationAreas(prev => {
        const target = prev.find(a => a.id === id);
        if (!target || target.status === 'active' || target.moisture <= baseline) {
          clearInterval(decayInterval);
          return prev;
        }
        return prev.map(a =>
          a.id === id ? { ...a, moisture: Math.max(baseline, a.moisture - 1) } : a
        );
      });
    }, 8000);
  };

  // CHANGE 4: Full rewrite — adds moisture rise during watering + decay after + proper interval cleanup
  const toggleIrrigation = (id) => {
    const area = irrigationAreas.find(a => a.id === id);
    if (!area) return;

    if (area.status === 'idle') {
      const seconds = area.duration * 60;
      setActiveTimers(prev => ({ ...prev, [id]: seconds }));
      setIrrigationAreas(prev =>
        prev.map(a => a.id === id ? { ...a, status: 'active', lastWatered: 'Just now' } : a)
      );

      const countdownInterval = setInterval(() => {
        setActiveTimers(prev => {
          const remaining = (prev[id] ?? 1) - 1;
          if (remaining <= 0) {
            clearInterval(countdownInterval);
            setIrrigationAreas(p => p.map(a => a.id === id ? { ...a, status: 'idle' } : a));
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            setWaterLog(p => [
              { id: Date.now(), zone: area.name, startTime: timeStr, duration: area.duration, date: 'Today' },
              ...p
            ]);
            setMoistureIntervals(prev => {
              if (prev[id]) clearInterval(prev[id]);
              const { [id]: _, ...rest } = prev;
              return rest;
            });
            startMoistureDecay(id, area.baselineMoisture ?? area.moisture);
            const { [id]: _, ...rest } = prev;
            return rest;
          }
          return { ...prev, [id]: remaining };
        });
      }, 1000);

      const moistureRiseInterval = setInterval(() => {
        setIrrigationAreas(prev => {
          const target = prev.find(a => a.id === id);
          if (!target || target.status !== 'active') { clearInterval(moistureRiseInterval); return prev; }
          if (target.moisture >= 95) return prev;
          const increase = Math.floor(Math.random() * 2) + 1;
          return prev.map(a =>
            a.id === id ? { ...a, moisture: Math.min(95, a.moisture + increase) } : a
          );
        });
      }, 3000);

      setMoistureIntervals(prev => ({ ...prev, [id]: moistureRiseInterval }));

    } else {
      setActiveTimers(prev => { const { [id]: _, ...rest } = prev; return rest; });
      setMoistureIntervals(prev => {
        if (prev[id]) clearInterval(prev[id]);
        const { [id]: _, ...rest } = prev;
        return rest;
      });
      setIrrigationAreas(prev => prev.map(a => a.id === id ? { ...a, status: 'idle' } : a));
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setWaterLog(p => [
        { id: Date.now(), zone: area.name, startTime: timeStr, duration: area.duration, date: 'Today' },
        ...p
      ]);
      startMoistureDecay(id, area.baselineMoisture ?? area.moisture);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-full mx-auto w-full pb-24 lg:pb-6">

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
        <div className="bg-[#24A159] text-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">Total Areas</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold">{irrigationAreas.length} <span className="text-base font-medium opacity-90 mx-1">Zones</span></h2>
            <p className="text-xs mt-1 opacity-80">Mapped irrigation sectors</p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Active Now</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-sky-600">{irrigationAreas.filter(a => a.status === 'active').length} <span className="text-base font-medium text-on-surface-variant mx-1">Watering</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Currently running irrigation cycles</p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Avg Moisture</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">{Math.round(irrigationAreas.reduce((s, a) => s + a.moisture, 0) / irrigationAreas.length)}<span className="text-2xl">%</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Across all mapped zones</p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Next Scheduled</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">{formatScheduleTime(getNextSchedule())}</h2>
            <p className="text-xs mt-1 text-on-surface-variant">Next irrigation cycle</p>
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
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">schedule</span>
              Schedule All
            </button>
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 bg-surface-container-high text-on-surface px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-sm">history</span>
              History
            </button>
          </div>
        </div>

        {/* Zone Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {irrigationAreas.map(area => (
            <div key={area.id} className={`rounded-2xl p-5 border transition-all ${area.status === 'active' ? 'bg-sky-50 border-sky-200 ring-2 ring-sky-300/40' : 'bg-surface-container-lowest border-zinc-100 hover:border-zinc-200'}`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-sm font-bold text-on-surface">{area.name}</h4>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${area.status === 'active' ? 'text-sky-600' : 'text-on-surface-variant'}`}>
                    {area.status === 'active' ? '● Watering…' : '○ Idle'}
                  </p>
                </div>
                <span className={`w-3 h-3 rounded-full mt-1 ${area.status === 'active' ? 'bg-sky-400 animate-pulse' : 'bg-zinc-200'}`}></span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Moisture</span>
                  <span className={`text-xl font-semibold ${area.moisture < 40 ? 'text-red-500' : area.moisture < 60 ? 'text-amber-500' : 'text-[#24A159]'}`}>
                    {area.moisture}<span className="text-sm font-normal text-on-surface-variant">%</span>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Duration</span>
                  <div className="flex items-baseline gap-1">
                    <input
                      type="number"
                      value={area.duration}
                      onChange={(e) => updateDuration(area.id, e.target.value)}
                      className="w-14 text-xl font-semibold text-on-surface bg-transparent border-b border-zinc-300 focus:border-sky-500 focus:outline-none text-center"
                      min="1"
                      max="120"
                    />
                    <span className="text-sm font-normal text-on-surface-variant">min</span>
                  </div>
                </div>
              </div>

              {/* Countdown or last watered */}
              <div className="flex items-center text-[10px] mb-3">
                {activeTimers[area.id] !== undefined ? (
                  <span className="flex items-center gap-1 text-sky-600 font-bold">
                    <span className="material-symbols-outlined text-xs">timer</span>
                    {formatTimer(activeTimers[area.id])} remaining
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-on-surface-variant">
                    <span className="material-symbols-outlined text-xs">schedule</span>
                    Last watered: {area.lastWatered}
                  </span>
                )}
              </div>

              {/* CHANGE 5: Moisture progress bar — animates live via transition-all duration-1000 */}
              <div className="w-full bg-zinc-100 rounded-full h-1.5 mb-4">
                <div
                  className={`h-1.5 rounded-full transition-all duration-1000 ${
                    area.moisture < 40 ? 'bg-red-400' :
                    area.moisture < 60 ? 'bg-amber-400' :
                    'bg-[#24A159]'
                  }`}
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
            <div>
              <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Total Events</span>
              <p className="text-lg font-bold text-on-surface">{waterLog.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">info</span>
            Irrigation linked to map-defined sectors
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-on-surface">Schedule Irrigation</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-3">Upcoming Schedules</p>
              {schedules.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No schedules set.</p>
              ) : (
                schedules.map(s => (
                  <div key={s.id} className="flex items-center justify-between bg-surface-container-low rounded-xl p-3 mb-2">
                    <div>
                      {/* CHANGE 6: formatScheduleTime applied here */}
                      <p className="text-sm font-bold text-on-surface">{formatScheduleTime(s.time)} — {s.zones}</p>
                      <p className="text-xs text-on-surface-variant">{s.days.join(', ')}</p>
                    </div>
                    <button
                      onClick={() => setSchedules(prev => prev.filter(x => x.id !== s.id))}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            <AddScheduleForm onAdd={(newSchedule) => {
              setSchedules(prev => [...prev, { ...newSchedule, id: Date.now() }]);
            }} />

            <button
              onClick={() => setIsModalOpen(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* CHANGE 7: History Modal — was completely missing, this is why the button did nothing */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] p-6 w-full max-w-md shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-lg font-bold text-on-surface">Irrigation History</h3>
                <p className="text-xs text-on-surface-variant mt-0.5">{waterLog.length} total events recorded</p>
              </div>
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="overflow-y-auto flex-1 flex flex-col gap-2 pr-1">
              {waterLog.length === 0 ? (
                <div className="text-center py-10">
                  <span className="material-symbols-outlined text-4xl text-zinc-300">water_drop</span>
                  <p className="text-sm text-on-surface-variant mt-2">No irrigation events yet.</p>
                </div>
              ) : (
                waterLog.map(log => (
                  <div key={log.id} className="flex items-center justify-between bg-surface-container-low rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-sky-600 text-sm">water_drop</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-on-surface">{log.zone}</p>
                        <p className="text-xs text-on-surface-variant">{log.date} · {log.startTime}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-on-surface">{log.duration} min</p>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Duration</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setIsHistoryOpen(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}


function AddScheduleForm({ onAdd }) {
  const [time, setTime] = useState('06:00');
  const [zones, setZones] = useState('All Zones');
  const [days, setDays] = useState([]);

  const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day) => {
    setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const handleAdd = () => {
    if (days.length === 0) return;
    onAdd({ time, zones, days });
    setTime('06:00');
    setZones('All Zones');
    setDays([]);
  };

  return (
    <div className="border-t border-zinc-100 pt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-3">Add New Schedule</p>
      <div className="flex gap-3 mb-3">
        <div className="flex flex-col gap-1 flex-1">
          <label className="text-[10px] uppercase font-bold text-on-surface-variant">Time</label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-sky-400"
          />
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <label className="text-[10px] uppercase font-bold text-on-surface-variant">Zone</label>
          <select
            value={zones}
            onChange={e => setZones(e.target.value)}
            className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-sky-400"
          >
            <option>All Zones</option>
            <option>Area 1 – Spinach Garden</option>
            <option>Area 2 – Tomato Section</option>
            <option>North Sector – Herb Beds</option>
            <option>Area 4 – Root Vegetables</option>
          </select>
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-4">
        {allDays.map(day => (
          <button
            key={day}
            onClick={() => toggleDay(day)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
              days.includes(day)
                ? 'bg-primary text-white'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <button
        onClick={handleAdd}
        disabled={days.length === 0}
        className="w-full py-2 rounded-xl bg-sky-500 text-white text-xs font-bold hover:bg-sky-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        + Add Schedule
      </button>
    </div>
  );
}