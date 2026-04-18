import { useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function TopNavBar() {
  const location = useLocation();
  const [lang, setLang] = useState('en');

  const getSubtitle = () => {
    if (location.pathname === '/fleet') return 'Fleet Hub';
    if (location.pathname === '/map') return 'Map View';
    if (location.pathname === '/sensors') return 'Sensors Hub';
    if (location.pathname === '/irrigation') return 'Irrigation';
    return null;
  };

  const subtitle = getSubtitle();

  return (
    <header className="flex justify-between items-center w-full px-6 py-4 lg:pl-28 fixed top-0 left-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>spa</span>
        </div>
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">AgriSenseNet</h1>
        {subtitle && (
          <span className="px-2 py-0.5 rounded text-[10px] bg-secondary-fixed text-on-secondary-fixed-variant font-bold tracking-widest uppercase">{subtitle}</span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-container-high transition-colors" title="Notifications">
          <span className="material-symbols-outlined text-on-surface-variant text-xl">notifications</span>
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* Dark Theme Toggle */}
        <button className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-container-high transition-colors" title="Toggle Theme">
          <span className="material-symbols-outlined text-on-surface-variant text-xl">dark_mode</span>
        </button>

        {/* Language Select */}
        <div className="hidden md:flex items-center bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 gap-1.5">
          <span className="material-symbols-outlined text-on-surface-variant text-lg">translate</span>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 p-0 pr-4 cursor-pointer"
          >
            <option value="en">English</option>
            <option value="si">සිංහල</option>
          </select>
        </div>
      </div>
    </header>
  );
}
