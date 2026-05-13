import { useEffect, useState } from 'react';

// Moratuwa, Sri Lanka
const LAT = 6.7953;
const LON = 79.9002;

const API_URL =
  `https://api.open-meteo.com/v1/forecast` +
  `?latitude=${LAT}&longitude=${LON}` +
  `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure,uv_index,weather_code` +
  `&daily=temperature_2m_max,temperature_2m_min` +
  `&timezone=Asia%2FColombo`;

// WMO weather code → { label, icon (Material Symbols), color }
function resolveCondition(code) {
  if (code === 0)                          return { label: 'Sunny',          icon: 'wb_sunny',          color: '#f59e0b' };
  if (code === 1)                          return { label: 'Mainly Clear',   icon: 'partly_cloudy_day', color: '#f59e0b' };
  if (code === 2)                          return { label: 'Partly Cloudy',  icon: 'partly_cloudy_day', color: '#94a3b8' };
  if (code === 3)                          return { label: 'Overcast',       icon: 'cloud',             color: '#71717a' };
  if ([45, 48].includes(code))             return { label: 'Foggy',          icon: 'foggy',             color: '#94a3b8' };
  if ([51, 53, 55].includes(code))         return { label: 'Drizzle',        icon: 'grain',             color: '#60a5fa' };
  if ([61, 63, 65, 80, 81, 82].includes(code)) return { label: 'Rainy',     icon: 'rainy',             color: '#3b82f6' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Snowy',     icon: 'ac_unit',           color: '#bae6fd' };
  if ([95, 96, 99].includes(code))         return { label: 'Thunderstorm',   icon: 'thunderstorm',      color: '#8b5cf6' };
  return                                          { label: 'Unknown',        icon: 'cloud',             color: '#71717a' };
}

function uvLabel(uv) {
  if (uv <= 2)  return 'Low';
  if (uv <= 5)  return 'Moderate';
  if (uv <= 7)  return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

function formatDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleString('en-US', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
    timeZone: 'Asia/Colombo',
  });
}

export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res  = await fetch(API_URL);
        const data = await res.json();
        if (cancelled) return;

        const c   = data.current;
        const d   = data.daily;
        const cond = resolveCondition(c.weather_code);

        setWeather({
          temp:      Math.round(c.temperature_2m),
          humidity:  Math.round(c.relative_humidity_2m),
          windSpeed: Math.round(c.wind_speed_10m),
          pressure:  Math.round(c.surface_pressure),
          uvIndex:   Math.round(c.uv_index),
          uvLabel:   uvLabel(c.uv_index),
          high:      Math.round(d.temperature_2m_max[0]),
          low:       Math.round(d.temperature_2m_min[0]),
          condition: cond,
          datetime:  formatDateTime(c.time),
        });
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    }

    load();
    const id = setInterval(load, 10 * 60 * 1000); // refresh every 10 min
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  return { weather, error };
}
