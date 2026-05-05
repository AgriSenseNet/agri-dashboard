import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', icon: 'dashboard' },
  { to: '/page', icon: 'grid_view' },
  { to: '/sensors', icon: 'sensors' },
  { to: '/fleet', icon: 'precision_manufacturing' },
  { to: '/irrigation', icon: 'water_drop' },
  { to: '/alerts', icon: 'notifications' },
  { to: '/map', icon: 'map' },
];

export default function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-20 flex-col items-center py-8 border-r border-zinc-100 bg-white dark:bg-zinc-950">
      <div className="mb-12">
        <span className="material-symbols-outlined text-[#24A159] text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
      </div>
      <nav className="flex flex-col gap-6 flex-1">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`rounded-2xl p-3 transition-all duration-200 scale-95 active:scale-90 ${isActive(item.to) ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900' : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-auto">
        <img alt="Farm Manager Profile" className="w-10 h-10 rounded-full object-cover grayscale hover:grayscale-0 transition-all" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWvs00BFm_9MwthWeiotM-Ng3wTl2A6-3f18RndPufRGjWtXt1GrzU22_5490Xb5z1H2hHsAv83o6QkWWRwYfclXh5nDZUueXEW9deuCebowkea0wdf7jNtlOByWQgQMCM4ga2SX99vBnCNpg5qDPdNhZ9jmbN-zUCO_aFBvf645dXYobxuIX91UHBZDSZK7NpjIhAGP8o47vs6s_3EXdCmvt1UL5wZmVmDKoBkCGydeh9KEaMH2MLNuu8B972s3oM1aeo4C1cIA" />
      </div>
    </aside>
  );
}
