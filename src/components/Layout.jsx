import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavBar from './TopNavBar';
import BottomNavBar from './BottomNavBar';
import { BackendProvider } from '../context/BackendContext';

export default function Layout() {
  const location = useLocation();
  const isFullBleed = location.pathname === '/map' || location.pathname === '/zones';

  return (
    <BackendProvider>
      <div className="flex min-h-screen text-on-surface bg-background antialiased relative">
        <Sidebar />
        <TopNavBar />
        <div className="flex-1 w-full bg-surface-container-low min-h-screen relative overflow-hidden">
          {isFullBleed ? (
            <Outlet />
          ) : (
            <main className="pt-20 pb-32 px-6 lg:pl-28 lg:pr-8 max-w-[1600px] mx-auto min-h-screen">
              <Outlet />
            </main>
          )}
        </div>
        <BottomNavBar />
      </div>
    </BackendProvider>
  );
}
