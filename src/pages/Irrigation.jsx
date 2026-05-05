import React, { useState, useRef, useEffect } from 'react';

const LS_SCHEDULES = 'agri:schedules';
const LS_WATERLOG = 'agri:waterlog';
const LS_HOLIDAYS = 'agri:holidays';

const DEFAULT_SCHEDULES = [
  { id: 1, time: "06:00", zones: "All Zones", days: ["Mon", "Wed", "Fri"] }
];

const DEFAULT_WATERLOG = [
  { id: 1, zone: 'Area 2 – Tomato Section', startTime: '08:30 AM', duration: 20, date: 'Today' },
  { id: 2, zone: 'North Sector – Herb Beds', startTime: '06:00 AM', duration: 10, date: 'Today' },
  { id: 3, zone: 'Area 1 – Spinach Garden', startTime: '06:45 PM', duration: 15, date: 'Yesterday' },
  { id: 4, zone: 'Area 4 – Root Vegetables', startTime: '12:15 PM', duration: 25, date: 'Yesterday' }
];

// WMO weather code -> human readable
const WMO_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Freezing drizzle (light)',
  57: 'Freezing drizzle (dense)',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Freezing rain (light)',
  67: 'Freezing rain (heavy)',
  71: 'Snow fall (slight)',
  73: 'Snow fall (moderate)',
  75: 'Snow fall (heavy)',
  77: 'Snow grains',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail'
};

// Assumed flow rate for reporting (litres per minute)
const LITRES_PER_MIN = 4;

const loadLS = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const saveLS = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore localStorage write errors
  }
};

export default function Irrigation() {
  // CHANGE 1: Added baselineMoisture to each zone
  const [irrigationAreas, setIrrigationAreas] = useState([
    { id: 1, name: 'Area 1 – Spinach Garden', status: 'idle', moisture: 42, duration: 15, lastWatered: '2 hours ago', baselineMoisture: 42, moistureTarget: 60, autoWaterEnabled: false },
    { id: 2, name: 'Area 2 – Tomato Section', status: 'idle', moisture: 58, duration: 20, lastWatered: '5 hours ago', baselineMoisture: 58, moistureTarget: 60, autoWaterEnabled: false },
    { id: 3, name: 'North Sector – Herb Beds', status: 'idle', moisture: 71, duration: 10, lastWatered: '1 hour ago', baselineMoisture: 71, moistureTarget: 60, autoWaterEnabled: false },
    { id: 4, name: 'Area 4 – Root Vegetables', status: 'idle', moisture: 35, duration: 25, lastWatered: '8 hours ago', baselineMoisture: 35, moistureTarget: 60, autoWaterEnabled: false },
  ]);
  const [schedules, setSchedules] = useState(() => loadLS(LS_SCHEDULES, DEFAULT_SCHEDULES));

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [waterLog, setWaterLog] = useState(() => loadLS(LS_WATERLOG, DEFAULT_WATERLOG));

  useEffect(() => saveLS(LS_SCHEDULES, schedules), [schedules]);
  useEffect(() => saveLS(LS_WATERLOG, waterLog), [waterLog]);

  const [holidays, setHolidays] = useState(() => loadLS(LS_HOLIDAYS, []));
  const [isSyncingHolidays, setIsSyncingHolidays] = useState(false);
  useEffect(() => saveLS(LS_HOLIDAYS, holidays), [holidays]);

  const [weatherInfo, setWeatherInfo] = useState(null);
  const [toast, setToast] = useState(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeTimers, setActiveTimers] = useState({});
  // CHANGE 2: New state to track moisture rise intervals
  const moistureIntervals = useRef({});
  const countdownIntervals = useRef({});
  // keep a ref to the latest irrigationAreas to avoid stale closures
  const irrigationAreasRef = useRef(irrigationAreas);
  useEffect(() => { irrigationAreasRef.current = irrigationAreas; }, [irrigationAreas]);

  const updateDuration = (id, newDuration) => {
    setIrrigationAreas(prev =>
      prev.map(area => area.id === id ? { ...area, duration: parseInt(newDuration) || 0 } : area)
    );
  };

  const updateMoistureTarget = (id, newTarget) => {
    setIrrigationAreas(prev => prev.map(a => a.id === id ? { ...a, moistureTarget: parseInt(newTarget) || 0 } : a));
  };

  const toggleAutoWater = (id) => {
    setIrrigationAreas(prev => prev.map(a => a.id === id ? { ...a, autoWaterEnabled: !a.autoWaterEnabled } : a));
  };



  // Weekly report state & helpers
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);

  const parseLogDate = (d) => {
    if (!d) return null;
    if (d === 'Today') return new Date().toISOString().slice(0, 10);
    if (d === 'Yesterday') { const y = new Date(); y.setDate(y.getDate() - 1); return y.toISOString().slice(0, 10); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    const parsed = new Date(d);
    if (!isNaN(parsed)) return parsed.toISOString().slice(0, 10);
    return null;
  };

  const generateWeeklyReport = (days = 7) => {
    const today = new Date();
    const endISO = today.toISOString().slice(0, 10);
    const start = new Date(); start.setDate(today.getDate() - (days - 1));
    const startISO = start.toISOString().slice(0, 10);

    let totalSessions = 0;
    let totalLitres = 0;
    const zoneUsage = {};
    let rainSkipped = 0;

    for (const log of waterLog) {
      const iso = parseLogDate(log.date);
      if (!iso) continue;
      if (iso < startISO || iso > endISO) continue;
      totalSessions += 1;
      const minutes = Number(log.duration) || 0;
      const litres = minutes * LITRES_PER_MIN;
      totalLitres += litres;
      zoneUsage[log.zone] = (zoneUsage[log.zone] || 0) + litres;
      if (log.note === 'Auto-skipped due to rain') rainSkipped += 1;
    }

    const zonesRank = Object.entries(zoneUsage).sort((a, b) => b[1] - a[1]).map(([zone, litres]) => ({ zone, litres: Math.round(litres) }));
    return { startISO, endISO, totalSessions, totalLitres: Math.round(totalLitres), zonesRank, rainSkipped };
  };

  const copyWeeklyReport = async () => {
    try {
      const rpt = generateWeeklyReport();
      let text = `Weekly Irrigation Report (${rpt.startISO} → ${rpt.endISO})\n`;
      text += `Total sessions: ${rpt.totalSessions}\n`;
      text += `Total water used: ${rpt.totalLitres} L\n`;
      text += `Rain-skipped events: ${rpt.rainSkipped}\n`;
      text += `Top zones:\n`;
      rpt.zonesRank.slice(0, 5).forEach((z, i) => { text += `${i + 1}. ${z.zone} — ${z.litres} L\n`; });
      await navigator.clipboard.writeText(text);
      setToast('Weekly report copied to clipboard');
      setTimeout(() => setToast(null), 2500);
    } catch {
      setToast('Failed to copy report');
      setTimeout(() => setToast(null), 2000);
    }
  };

  const stopAll = React.useCallback(() => {
    const currentAreas = irrigationAreasRef.current || irrigationAreas;
    const activeAreas = currentAreas.filter(a => a.status === 'active');
    const activeIds = activeAreas.map(a => a.id);
    if (activeIds.length === 0) return;

    // clear intervals
    activeIds.forEach(id => {
      if (countdownIntervals.current && countdownIntervals.current[id]) {
        clearInterval(countdownIntervals.current[id]);
        delete countdownIntervals.current[id];
      }
      if (moistureIntervals.current && moistureIntervals.current[id]) {
        clearInterval(moistureIntervals.current[id]);
        delete moistureIntervals.current[id];
      }
    });

    setActiveTimers(prev => {
      const copy = { ...prev };
      activeIds.forEach(id => { delete copy[id]; });
      return copy;
    });

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setWaterLog(prev => {
      const events = activeAreas.map(a => ({ id: Date.now() + Math.random(), zone: a.name, startTime: timeStr, duration: a.duration, date: now.toISOString().slice(0, 10) }));
      return [...events, ...prev];
    });

    setIrrigationAreas(prev => prev.map(a => a.status === 'active' ? { ...a, status: 'idle' } : a));

    // start decay based on snapshot of active areas (avoid stale closure)
    activeAreas.forEach(area => {
      startMoistureDecay(area.id, area.baselineMoisture ?? area.moisture);
    });

    setToast('Stopped all irrigation');
    setTimeout(() => setToast(null), 3000);
  }, []);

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

  const formatScheduleMonth = (month) => {
    if (!month) return 'All Months';
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const parts = String(month).split('-');
    if (parts.length !== 2) return month;
    const [year, m] = parts;
    const mi = parseInt(m, 10) - 1;
    return `${monthNames[mi] ?? m} ${year}`;
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // CHANGE 3: New helper — slowly decays moisture back to baseline after watering stops
  const startMoistureDecay = React.useCallback((id, baseline) => {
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
  }, []);

  // CHANGE 4: Full rewrite — adds moisture rise during watering + decay after + proper interval cleanup
  const toggleIrrigation = React.useCallback((id) => {
    const area = irrigationAreasRef.current.find(a => a.id === id);
    if (!area) return;

    if (area.status === 'idle' && weatherInfo?.willRain) {
      setToast('Skipping watering: rain expected in next 12 hours.');
      setTimeout(() => setToast(null), 3500);
      return;
    }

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
            if (countdownIntervals.current && countdownIntervals.current[id]) {
              clearInterval(countdownIntervals.current[id]);
              delete countdownIntervals.current[id];
            }
            setIrrigationAreas(p => p.map(a => a.id === id ? { ...a, status: 'idle' } : a));
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            setWaterLog(p => [
              { id: Date.now(), zone: area.name, startTime: timeStr, duration: area.duration, date: 'Today' },
              ...p
            ]);
            if (moistureIntervals.current && moistureIntervals.current[id]) {
              clearInterval(moistureIntervals.current[id]);
              delete moistureIntervals.current[id];
            }
            startMoistureDecay(id, area.baselineMoisture ?? area.moisture);
            const { [id]: _, ...rest } = prev;
            return rest;
          }
          return { ...prev, [id]: remaining };
        });
      }, 1000);

      // store countdown interval so we can clear it later
      countdownIntervals.current[id] = countdownInterval;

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

      moistureIntervals.current[id] = moistureRiseInterval;

    } else {
      if (countdownIntervals.current && countdownIntervals.current[id]) {
        clearInterval(countdownIntervals.current[id]);
        delete countdownIntervals.current[id];
      }
      setActiveTimers(prev => { const { [id]: _, ...rest } = prev; return rest; });
      if (moistureIntervals.current && moistureIntervals.current[id]) {
        clearInterval(moistureIntervals.current[id]);
        delete moistureIntervals.current[id];
      }
      setIrrigationAreas(prev => prev.map(a => a.id === id ? { ...a, status: 'idle' } : a));
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setWaterLog(p => [
        { id: Date.now(), zone: area.name, startTime: timeStr, duration: area.duration, date: 'Today' },
        ...p
      ]);
      startMoistureDecay(id, area.baselineMoisture ?? area.moisture);
    }
  }, [weatherInfo, startMoistureDecay]);

  // keep a ref to the latest toggleIrrigation to be callable from effects
  const toggleIrrigationRef = useRef(null);
  useEffect(() => { toggleIrrigationRef.current = toggleIrrigation; }, [toggleIrrigation]);

  // Auto-water tracking ref and effect (moved here so toggleIrrigation is defined)
  const autoTriggeredRef = useRef({});
  useEffect(() => {
    irrigationAreas.forEach(area => {
      const target = area.moistureTarget ?? 60;
      if (area.autoWaterEnabled && area.status !== 'active') {
        if (area.moisture < target && !autoTriggeredRef.current[area.id]) {
          // trigger watering
          toggleIrrigationRef.current?.(area.id);
          const now = new Date();
          const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          setWaterLog(prev => [{ id: Date.now() + Math.random(), zone: area.name, startTime: timeStr, duration: area.duration, date: now.toISOString().slice(0, 10), note: 'Auto-triggered (moisture low)' }, ...prev]);
          autoTriggeredRef.current[area.id] = true;
        } else if (area.moisture >= (target + 3) && autoTriggeredRef.current[area.id]) {
          autoTriggeredRef.current[area.id] = false;
        }
      }
    });
  }, [irrigationAreas]);

  // Schedule runner: check schedules every 15s and run matching schedules once per day
  const scheduleLastRunRef = useRef({});
  useEffect(() => {
    const tick = async () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hh}:${mm}`;
      const dateStr = now.toISOString().slice(0, 10);
      const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];

      if (!schedules || schedules.length === 0) return;
      for (const s of schedules) {
        if (!s.time || s.time !== timeStr) continue;
        if (s.days && s.days.length > 0 && !s.days.includes(weekday)) continue;
        if (s.specificDate && s.specificDate !== dateStr) continue;
        if (s.month && s.month !== monthStr) continue;

        // prevent multiple runs for same schedule on same date
        const last = scheduleLastRunRef.current[s.id];
        if (last === dateStr) continue;

        // Before running, re-check weather for the scheduled date and skip if rainy
        let willRainOnDate = false;
        try {
          const forecast = await fetchWeatherForDate(dateStr, 0);
          if (forecast && forecast.days && forecast.days.length > 0) {
            const day = forecast.days.find(d => d.date === dateStr) || forecast.days[0];
            if (day) willRainOnDate = (day.weathercode >= 51) || ((day.precipProb || 0) >= 60);
          }
        } catch {
          // ignore weather errors and proceed
        }

        if (willRainOnDate) {
          // log auto-skip and mark as run
          scheduleLastRunRef.current[s.id] = dateStr;
          if (s.zones === 'All Zones') {
            (irrigationAreasRef.current || []).forEach(area => {
              setWaterLog(prev => [{ id: Date.now() + Math.random(), zone: area.name, startTime: timeStr, duration: 0, date: dateStr, note: 'Auto-skipped due to rain' }, ...prev]);
            });
          } else {
            setWaterLog(prev => [{ id: Date.now() + Math.random(), zone: s.zones, startTime: timeStr, duration: 0, date: dateStr, note: 'Auto-skipped due to rain' }, ...prev]);
          }
          continue;
        }

        // mark as run and execute
        scheduleLastRunRef.current[s.id] = dateStr;
        const runner = toggleIrrigationRef.current;
        if (!runner) continue;
        if (s.zones === 'All Zones') {
          (irrigationAreasRef.current || []).forEach(area => { if (area.status !== 'active') runner(area.id); });
        } else {
          const target = (irrigationAreasRef.current || []).find(a => a.name === s.zones);
          if (target && target.status !== 'active') runner(target.id);
        }
      }
    };

    // run immediately and periodically
    tick().catch(() => { });
    const id = setInterval(() => { tick().catch(() => { }); }, 15000);
    return () => clearInterval(id);
  }, [schedules]);

  // --- Calendar sync & ICS export ---
  const parseICS = (txt) => {
    // unfold folded lines per RFC 5545 (lines that continue start with space or tab)
    const unfolded = String(txt).replace(/\r\n[ \t]/g, '');
    const events = [];
    const blocks = unfolded.split('BEGIN:VEVENT');
    for (let i = 1; i < blocks.length; i++) {
      const block = blocks[i];
      const summaryMatch = block.match(/SUMMARY:(.+)/);
      const dtMatch = block.match(/DTSTART(?:;[^:]*)?:([0-9TZ]+)/);
      if (dtMatch) {
        let raw = dtMatch[1].trim();
        const datePart = raw.slice(0, 8);
        if (datePart.length === 8) {
          const dateStr = `${datePart.slice(0, 4)}-${datePart.slice(4, 6)}-${datePart.slice(6, 8)}`;
          events.push({ date: dateStr, summary: summaryMatch ? summaryMatch[1].trim() : '' });
        }
      }
    }
    return events;
  };

  const fetchSriLankaHolidays = async () => {
    setIsSyncingHolidays(true);
    try {
      const url = 'https://calendar.google.com/calendar/ical/en.sri_lanka%23holiday%40group.v.calendar.google.com/public/basic.ics';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch holidays');
      const text = await res.text();
      const items = parseICS(text);
      setHolidays(items);
    } catch (err) {
      console.error('Holiday sync failed', err);
    } finally {
      setIsSyncingHolidays(false);
    }
  };

  const downloadICSForSchedule = (s) => {
    const pad = (n) => String(n).padStart(2, '0');
    const formatUTC = (d) => {
      return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
    };

    const events = [];
    if (s.month) {
      const [y, m] = s.month.split('-').map(n => parseInt(n, 10));
      const daysInMonth = new Date(y, m, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dt = new Date(y, m - 1, d);
        const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()];
        if (s.days.includes(weekday)) {
          const [hh, mm] = (s.time || '06:00').split(':').map(Number);
          const start = new Date(y, m - 1, d, hh, mm, 0);
          const end = new Date(start.getTime() + 30 * 60000);
          events.push({ start, end });
        }
      }
    } else {
      // fallback: next matching weekday
      const now = new Date();
      let found = null;
      for (let i = 0; i < 14; i++) {
        const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()];
        if (s.days.includes(weekday)) { found = dt; break; }
      }
      if (found) {
        const [hh, mm] = (s.time || '06:00').split(':').map(Number);
        const start = new Date(found.getFullYear(), found.getMonth(), found.getDate(), hh, mm, 0);
        const end = new Date(start.getTime() + 30 * 60000);
        events.push({ start, end });
      }
    }

    if (events.length === 0) return;

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AgriSenseNet//agri-dashboard//EN',
      'CALSCALE:GREGORIAN'
    ];

    for (const ev of events) {
      // Use deterministic UID based on event start and schedule id
      const uid = `${s.id || 'sch'}-${ev.start.getTime()}@agri-dashboard`;
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${formatUTC(new Date())}`);
      lines.push(`DTSTART:${formatUTC(ev.start)}`);
      lines.push(`DTEND:${formatUTC(ev.end)}`);
      lines.push(`SUMMARY:Irrigation — ${s.zones}`);
      lines.push('END:VEVENT');
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = `schedule-${s.id || events[0].start.getTime()}.ics`;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const anyActive = irrigationAreas.some(a => a.status === 'active');

  // Fetch Open-Meteo weather for Negombo, Sri Lanka to detect rain
  const fetchWeather = async () => {
    try {
      const lat = 7.2083; // Negombo approx
      const lon = 79.8358;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=weathercode,precipitation_probability&current_weather=true&timezone=Asia%2FColombo&forecast_days=2`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();

      const times = data.hourly?.time || [];
      const codes = data.hourly?.weathercode || [];
      const probs = data.hourly?.precipitation_probability || [];
      const now = new Date();
      let startIdx = times.findIndex(t => new Date(t) >= now);
      if (startIdx === -1) startIdx = 0;
      const endIdx = Math.min(times.length, startIdx + 12);
      const codesSlice = codes.slice(startIdx, endIdx);
      const probsSlice = probs.slice(startIdx, endIdx);
      const rainByCode = codesSlice.some(c => c >= 51);
      const rainByProb = probsSlice.some(p => p >= 60);
      const willRain = rainByCode || rainByProb;

      const currentCode = data.current_weather?.weathercode;
      const description = WMO_CODES[currentCode] || '';

      const result = { data, willRain, description };
      setWeatherInfo(result);
      return result;
    } catch (err) {
      console.error('Weather fetch error', err);
      setWeatherInfo(null);
      return null;
    }
  };

  // Fetch daily weather for a specific date (optionally include +/- windowDays)
  const fetchWeatherForDate = async (dateStr, windowDays = 1) => {
    try {
      const lat = 7.2083;
      const lon = 79.8358;
      const d = new Date(dateStr);
      const start = new Date(d);
      start.setDate(d.getDate() - windowDays);
      const end = new Date(d);
      end.setDate(d.getDate() + windowDays);
      const startISO = start.toISOString().slice(0, 10);
      const endISO = end.toISOString().slice(0, 10);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,precipitation_probability_max,temperature_2m_max&timezone=Asia%2FColombo&start_date=${startISO}&end_date=${endISO}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch day-weather');
      const data = await res.json();
      if (!data.daily || !data.daily.time) return null;
      const days = data.daily.time.map((t, i) => {
        const code = (data.daily.weathercode || [])[i];
        const precip = (data.daily.precipitation_probability_max || data.daily.precipitation_probability || [])[i] ?? 0;
        const tempMax = (data.daily.temperature_2m_max || [])[i];
        return {
          date: t,
          weathercode: code,
          precipProb: precip,
          temp_max: tempMax,
          willRain: (code >= 51) || (precip >= 60)
        };
      });
      return { days };
    } catch (err) {
      console.error('fetchWeatherForDate error', err);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => { if (!mounted) return; await fetchWeather(); })();
    return () => { mounted = false; };
  }, []);

  // Poll weather periodically — if rain is detected while watering, stop all and notify
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const res = await fetchWeather();
        if (!mounted) return;
        if (res?.willRain && anyActive) {
          stopAll();
          setToast('Rain detected — stopped active irrigation');
          setTimeout(() => setToast(null), 3500);
          const now = new Date();
          const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          setWaterLog(prev => [{ id: Date.now() + Math.random(), zone: 'All Zones', startTime: timeStr, duration: 0, date: now.toISOString().slice(0, 10), note: 'Stopped due to rain' }, ...prev]);
        }
      } catch {
        // ignore
      }
    };

    const id = setInterval(() => { check().catch(() => { }); }, 60000);
    check().catch(() => { });
    return () => { mounted = false; clearInterval(id); };
  }, [anyActive, stopAll]);

  // Close modals on Escape key when open
  useEffect(() => {
    if (!isModalOpen && !isHistoryOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') { setIsModalOpen(false); setIsHistoryOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen, isHistoryOpen]);

  return (
    <>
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

          <div className={`rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100 ${weatherInfo?.willRain ? 'bg-sky-50 border-sky-200 ring-2 ring-sky-300/40' : 'bg-white'}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Weather & Next</p>
            <div className="mt-4">
              <h2 className={`text-3xl font-bold ${weatherInfo?.willRain ? 'text-sky-600' : 'text-on-surface'}`}>
                {weatherInfo?.data?.current_weather ? `${Math.round(weatherInfo.data.current_weather.temperature)}°C` : '—'}
                {weatherInfo ? (
                  <span className="text-base font-medium opacity-90 mx-1">{weatherInfo.description || ''}</span>
                ) : (
                  <button onClick={fetchWeather} className="text-xs text-sky-600 ml-2">Retry</button>
                )}
              </h2>
              <p className="text-xs mt-1 text-on-surface-variant">
                {weatherInfo?.willRain ? 'Rain expected — skip' : formatScheduleTime(getNextSchedule())}
              </p>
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
              {anyActive && (
                <button
                  onClick={stopAll}
                  className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors animate-pulse border border-red-200"
                >
                  <span className="material-symbols-outlined text-sm">stop</span>
                  Stop All
                </button>
              )}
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
                    className={`h-1.5 rounded-full transition-all duration-1000 ${area.moisture < 40 ? 'bg-red-400' :
                      area.moisture < 60 ? 'bg-amber-400' :
                        'bg-[#24A159]'
                      }`}
                    style={{ width: `${area.moisture}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-semibold">Target</label>
                    <input
                      type="number"
                      value={area.moistureTarget}
                      onChange={(e) => updateMoistureTarget(area.id, e.target.value)}
                      className="w-16 text-sm px-2 py-1 rounded-lg border border-zinc-200"
                      min="30"
                      max="90"
                    />
                    <span className="text-xs text-on-surface-variant">%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold">Auto-water</span>
                    <button onClick={() => toggleAutoWater(area.id)} className={`px-2 py-1 rounded-lg text-xs font-bold ${area.autoWaterEnabled ? 'bg-primary text-white' : 'bg-surface-container-high text-on-surface-variant'}`}>
                      {area.autoWaterEnabled ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => toggleIrrigation(area.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${area.status === 'active'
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
          <div className="fixed inset-0 bg-black/40 z-50 flex items-start md:items-center justify-center p-4 overflow-auto" onClick={() => setIsModalOpen(false)} role="dialog" aria-modal="true">
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[20px] p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-bold text-on-surface">Schedule Irrigation</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={fetchSriLankaHolidays}
                    disabled={isSyncingHolidays}
                    className="flex items-center gap-2 bg-surface-container-high text-on-surface px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">sync</span>
                    {isSyncingHolidays ? 'Syncing…' : 'Sync Sri Lanka Calendar'}
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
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
                        <p className="text-xs text-on-surface-variant">{s.days.join(', ')}{s.month ? ' · ' + formatScheduleMonth(s.month) : ''}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => downloadICSForSchedule(s)}
                          title="Export to calendar (.ics)"
                          className="text-sky-500 hover:text-sky-700 transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">file_download</span>
                        </button>
                        <button
                          onClick={() => setSchedules(prev => prev.filter(x => x.id !== s.id))}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <AddScheduleForm onAdd={(newSchedule) => {
                setSchedules(prev => [...prev, { ...newSchedule, id: Date.now() }]);
              }} holidays={holidays} fetchWeatherForDate={fetchWeatherForDate} />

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
          <div className="fixed inset-0 bg-black/40 z-50 flex items-start md:items-center justify-center p-4 overflow-auto" onClick={() => setIsHistoryOpen(false)} role="dialog" aria-modal="true">
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[20px] p-6 w-full max-w-md shadow-xl max-h-[85vh] overflow-y-auto flex flex-col">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="text-lg font-bold text-on-surface">Irrigation History</h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">{waterLog.length} total events recorded</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowWeeklyReport(prev => !prev)}
                    className="px-3 py-1 rounded-lg bg-surface-container-high text-xs font-bold hover:bg-surface-container transition-colors"
                  >
                    Weekly Report
                  </button>
                  <button
                    onClick={() => setIsHistoryOpen(false)}
                    className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              </div>

              {showWeeklyReport && (
                (() => {
                  const rpt = generateWeeklyReport();
                  return (
                    <div className="mb-4 bg-surface-container-low rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-sm font-bold">Weekly Report</p>
                          <p className="text-xs text-on-surface-variant">{rpt.startISO} → {rpt.endISO}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={copyWeeklyReport} className="px-3 py-1 rounded-lg bg-primary text-white text-xs font-bold">Copy report</button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-on-surface-variant">Total sessions</p>
                          <p className="font-bold">{rpt.totalSessions}</p>
                        </div>
                        <div>
                          <p className="text-xs text-on-surface-variant">Total water used</p>
                          <p className="font-bold">{rpt.totalLitres} L</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs text-on-surface-variant">Rain-skipped events</p>
                          <p className="font-bold">{rpt.rainSkipped}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs text-on-surface-variant">Top zones</p>
                          <ol className="list-decimal list-inside text-sm">
                            {rpt.zonesRank.slice(0, 5).map(z => (
                              <li key={z.zone}>{z.zone} — {z.litres} L</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}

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
                          {log.note && (
                            <p className="text-xs text-on-surface-variant mt-1">{log.note}</p>
                          )}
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
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white px-4 py-2 rounded-lg shadow">{toast}</div>
      )}
    </>
  );
}


function AddScheduleForm({ onAdd, holidays, fetchWeatherForDate }) {
  const [time, setTime] = useState('06:00');
  const [zones, setZones] = useState('All Zones');
  const todayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const getTodayAbbrev = () => todayMap[new Date().getDay()];
  const [days, setDays] = useState(() => [getTodayAbbrev()]);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [selectedDate, setSelectedDate] = useState(null);
  const [clickedHolidayName, setClickedHolidayName] = useState(null);

  const [forecastPreview, setForecastPreview] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (!selectedDate || !fetchWeatherForDate) { setForecastPreview(null); return; }
    (async () => {
      try {
        const res = await fetchWeatherForDate(selectedDate, 1);
        if (mounted) setForecastPreview(res);
      } catch {
        if (mounted) setForecastPreview(null);
      }
    })();
    return () => { mounted = false; };
  }, [selectedDate, fetchWeatherForDate]);

  const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day) => {
    setDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const handleAdd = () => {
    if (days.length === 0) return;
    onAdd({ time, zones, days, month, specificDate: selectedDate });
    setTime('06:00');
    setZones('All Zones');
    setDays([getTodayAbbrev()]);
    setMonth(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    });
    setSelectedDate(null);
  };

  // Month preview helpers (show dates for the selected month and allow month navigation)
  const parseMonthToDate = (mStr) => {
    if (!mStr) { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }
    const parts = String(mStr).split('-');
    if (parts.length !== 2) { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }
    const [y, mm] = parts;
    return new Date(parseInt(y, 10), parseInt(mm, 10) - 1, 1);
  };

  const changeMonth = (offset) => {
    const d = parseMonthToDate(month);
    d.setMonth(d.getMonth() + offset);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const monthDate = parseMonthToDate(month);
  const monthNamesFull = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // daysInMonth not required by the compact calendar implementation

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
        {/* Month input removed for compact Add Schedule UI */}
      </div>

      {/* Calendar month preview - compact layout */}
      <div className="mt-2 mb-2 p-2 bg-surface-container-low rounded-xl shadow-sm w-full max-w-full">
        <div className="flex items-center justify-between mb-1">
          <div className="text-sm font-medium">{monthNamesFull[monthDate.getMonth()]} {monthDate.getFullYear()}</div>
          <div className="flex gap-2">
            <button type="button" onClick={() => changeMonth(-1)} className="px-2 py-1 rounded-lg bg-surface-container-high text-xs">‹</button>
            <button type="button" onClick={() => changeMonth(1)} className="px-2 py-1 rounded-lg bg-surface-container-high text-xs">›</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-[9px] text-on-surface-variant mb-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center font-semibold">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-[12px]">
          {(() => {
            const firstDay = monthDate.getDay();
            const total = 42; // 6 weeks
            const cells = Array.from({ length: total }, (_, idx) => {
              const dayOffset = idx - firstDay + 1;
              const dt = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayOffset);
              const isCurrent = dt.getMonth() === monthDate.getMonth();
              const dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
              const matched = (holidays || []).filter(h => h.date === dateStr);
              const isHoliday = matched.length > 0;
              const isToday = dateStr === (new Date()).toISOString().slice(0, 10);
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setClickedHolidayName(isHoliday ? matched.map(m => m.summary).join(', ') : null);
                    // make calendar act as month picker: sync month to clicked date
                    setMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
                  }}
                  title={isHoliday ? matched.map(m => m.summary).join(', ') : ''}
                  className={`w-full p-1 text-center rounded ${!isCurrent ? 'text-on-surface-variant' : 'text-on-surface'} ${isHoliday ? 'bg-red-50 text-red-600' : ''} ${isSelected ? 'bg-primary text-white' : ''} ${isToday ? 'ring-1 ring-sky-200' : ''}`}
                >
                  {dt.getDate()}
                </button>
              );
            });
            return cells;
          })()}
        </div>
        {selectedDate && (
          <div className="mt-2">
            {forecastPreview ? (
              (() => {
                const day = forecastPreview.days?.find(d => d.date === selectedDate) || forecastPreview.days?.[Math.floor((forecastPreview.days?.length || 1) / 2)];
                if (!day) return <div className="text-xs text-on-surface-variant">No forecast available</div>;
                const label = `${Math.round(day.temp_max)}°C · ${Math.round(day.precipProb || 0)}% ${((day.precipProb || 0) >= 60 || day.weathercode >= 51) ? 'rain likely' : 'rain unlikely'}`;
                return <div className="text-sm font-medium">{label}</div>;
              })()
            ) : (
              <div className="text-xs text-on-surface-variant">Loading forecast…</div>
            )}
          </div>
        )}
        {clickedHolidayName && (
          <div className="text-xs text-red-600 mt-1">{clickedHolidayName}</div>
        )}
      </div>

      <div className="flex gap-1.5 flex-wrap mb-4">
        {allDays.map(day => (
          <button
            key={day}
            onClick={() => toggleDay(day)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${days.includes(day)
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