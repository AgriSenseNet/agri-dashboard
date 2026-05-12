import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import NotificationMenu from './NotificationMenu';
import { useAuth } from '../context/AuthContext';

export default function TopNavBar() {
  const location = useLocation();
  const [lang, setLang] = useState('en');
  const { keycloak } = useAuth();
  const username = keycloak?.tokenParsed?.preferred_username || keycloak?.tokenParsed?.name || 'User';

  const getSubtitle = () => {
    if (location.pathname === '/fleet') return 'Fleet Hub';
    if (location.pathname === '/map') return 'Map View';
    if (location.pathname === '/sensors') return 'Sensors Hub';
    if (location.pathname === '/irrigation') return 'Irrigation';
    if (location.pathname === '/alerts') return 'Alert Center';
    return null;
  };

  const subtitle = getSubtitle();

  return (
    <header className="h-16 flex justify-between items-center w-full px-6 fixed top-0 left-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-200">
      <div className="flex items-center gap-4">
        <img src="/logo.svg" alt="Cropwise" className="w-10 h-10" />
        <h1 className="text-xl font-bold text-zinc-900 tracking-tight">Cropwise</h1>
        {subtitle && (
          <span className="px-2 py-0.5 rounded text-[10px] bg-secondary-fixed text-on-secondary-fixed-variant font-bold tracking-widest uppercase">{subtitle}</span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <NotificationMenu />

        <button
          onClick={() => keycloak.logout({ redirectUri: window.location.origin })}
          title={`Sign out (${username})`}
          className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors text-zinc-500"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span className="hidden md:inline text-xs font-semibold">{username}</span>
        </button>

        {/* Dark Theme Toggle */}
        <button className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-container-high transition-colors" title="Toggle Theme">
          <span className="material-symbols-outlined text-on-surface-variant text-xl">dark_mode</span>
        </button>

        {/* Language Select */}
        <div className="hidden md:flex items-center bg-white border border-zinc-200 rounded-xl px-3 py-2 gap-1.5">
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
