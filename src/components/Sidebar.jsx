import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', icon: 'dashboard', label: 'Dashboard' },
  { to: '/page', icon: 'grid_view', label: 'Page' },
  { to: '/sensors', icon: 'sensors', label: 'Sensors' },
  { to: '/irrigation', icon: 'water_drop', label: 'Irrigation' },
  { to: '/alerts', icon: 'notifications', label: 'Alerts' },
  { to: '/zones', icon: 'hub', label: 'Zones' },
  { to: '/map', icon: 'map', label: 'Map' },
];

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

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
    </aside>
  );
}
