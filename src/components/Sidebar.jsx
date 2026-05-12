import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', icon: 'dashboard', label: 'Dashboard' },
  { to: '/sensors', icon: 'sensors', label: 'Sensors' },
  { to: '/map', icon: 'map', label: 'Map' },
  { to: '/page', icon: 'grid_view', label: 'Page' },
  { to: '/irrigation', icon: 'water_drop', label: 'Irrigation' },
  { to: '/alerts', icon: 'notifications', label: 'Alerts' },
];

export default function Sidebar() {
  const location = useLocation();
  const { keycloak } = useAuth();
  const isActive = (path) => location.pathname === path;
  const username = keycloak.tokenParsed?.preferred_username || keycloak.tokenParsed?.name || 'User';

  return (
    <aside className="hidden lg:flex fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-24 flex-col items-center py-4 border-r border-zinc-200 bg-white">
      <nav className="flex flex-col gap-1 w-full px-3">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 px-1 w-full transition-all duration-200 active:scale-95 ${isActive(item.to) ? 'bg-[#24A159] text-white' : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'}`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>{item.icon}</span>
            <span className="text-[9px] font-semibold tracking-wide leading-none">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-2 px-3 w-full">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
          <span className="text-xs font-bold text-green-700">{username[0].toUpperCase()}</span>
        </div>
        <button
          onClick={() => keycloak.logout()}
          title={`Sign out (${username})`}
          className="flex flex-col items-center gap-1 rounded-2xl py-2 px-1 w-full text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>logout</span>
          <span className="text-[9px] font-semibold tracking-wide leading-none">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
