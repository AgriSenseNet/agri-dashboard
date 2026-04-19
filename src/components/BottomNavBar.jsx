import { Link, useLocation } from 'react-router-dom';

export default function BottomNavBar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const NavItem = ({ to, icon, label }) => (
    <Link to={to} className={`flex flex-col items-center hover:scale-110 transition-transform active:scale-90 ${isActive(to) ? 'text-[#24A159]' : 'text-zinc-400 dark:text-zinc-500'}`}>
      <span className="material-symbols-outlined">{icon}</span>
      <span className="label-sm uppercase tracking-widest font-bold text-[8px] mt-1">{label}</span>
    </Link>
  );

  return (
    <nav className="lg:hidden fixed bottom-8 left-0 right-0 z-50 flex justify-around items-center bg-zinc-900/90 dark:bg-zinc-100/90 backdrop-blur-xl w-[94%] max-w-lg mx-auto rounded-full py-3 px-6 shadow-2xl shadow-black/20">
      <NavItem to="/" icon="home" label="Home" />
      <NavItem to="/page" icon="grid_view" label="Page" />
      <NavItem to="/sensors" icon="sensors" label="Sensors" />
      <NavItem to="/fleet" icon="precision_manufacturing" label="Fleet" />
      <NavItem to="/irrigation" icon="water_drop" label="Irrigate" />
      <NavItem to="/map" icon="map" label="Map" />
    </nav>
  );
}
