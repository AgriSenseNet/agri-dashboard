import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sky, Text } from '@react-three/drei';
import { useBackend } from '../context/BackendContext';

// --- 3D Components ---

// Greenhouse Area 1
function GreenhouseScene() {
  return (
    <group>
      <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#3d6b45" />
      </mesh>

      {/* Greenhouse Structure */}
      {/* Frames */}
      <Box args={[12, 0.2, 0.2]} position={[0, 4, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12, 0.2, 0.2]} position={[0, 4, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      
      <Box args={[0.2, 4, 0.2]} position={[-6, 2, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[6, 2, 4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[-6, 2, -4]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 4, 0.2]} position={[6, 2, -4]}><meshStandardMaterial color="#d1d5db" /></Box>

      {/* Roof Pitch */}
      <Box args={[0.2, 3, 0.2]} position={[-6, 5, 2]} rotation={[Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[6, 5, 2]} rotation={[Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[-6, 5, -2]} rotation={[-Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[0.2, 3, 0.2]} position={[6, 5, -2]} rotation={[-Math.PI / 4, 0, 0]}><meshStandardMaterial color="#d1d5db" /></Box>
      <Box args={[12, 0.2, 0.2]} position={[0, 6, 0]}><meshStandardMaterial color="#d1d5db" /></Box>

      {/* Glass */}
      <Box args={[12.2, 4.2, 8.2]} position={[0, 2, 0]} material-transparent material-opacity={0.2} material-color="#a5f3fc" />
      
      {/* Plants (Tomatoes) inside */}
      <group position={[0, 0, 0]}>
         {/* Row 1 */}
         <Box args={[10, 0.5, 1]} position={[0, 0, 2]}><meshStandardMaterial color="#5c4033" /></Box>
         {[-4, -2, 0, 2, 4].map((x, i) => (
           <group key={`r1-${i}`} position={[x, 0.5, 2]}>
              <Cylinder args={[0.1, 0.1, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#22c55e" /></Cylinder>
              <Box args={[0.6, 0.6, 0.6]} position={[0, 2, 0]}><meshStandardMaterial color="#15803d" /></Box>
              <mesh position={[0.4, 1.5, 0.2]}><sphereGeometry args={[0.15]}/><meshStandardMaterial color="#ef4444" /></mesh>
           </group>
         ))}

         {/* Row 2 */}
         <Box args={[10, 0.5, 1]} position={[0, 0, -2]}><meshStandardMaterial color="#5c4033" /></Box>
         {[-4, -2, 0, 2, 4].map((x, i) => (
           <group key={`r2-${i}`} position={[x, 0.5, -2]}>
              <Cylinder args={[0.1, 0.1, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#22c55e" /></Cylinder>
              <Box args={[0.6, 0.6, 0.6]} position={[0, 2, 0]}><meshStandardMaterial color="#15803d" /></Box>
              <mesh position={[0.4, 1.5, 0.2]}><sphereGeometry args={[0.15]}/><meshStandardMaterial color="#ef4444" /></mesh>
           </group>
         ))}
      </group>

      {/* Sensor Data Billboard */}
      <group position={[0, 7, 0]}>
        <Billboard text="Soil Temp: 24°C" position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text="Soil Moisture: 65%" position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text="Humidity: 82%" position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text="Water Consumed: 128L" position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>
    </group>
  );
}

// Open Bed Area 2
function OpenBedScene() {
  return (
    <group>
      <Sky distance={450000} sunPosition={[10, 5, 10]} inclination={0.2} azimuth={0.25} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
      
      {/* Ground Surface - Dirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[25, 25]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Plant Rows (Chilly) */}
      <group position={[0, 0, 0]}>
         {[-6, -2, 2, 6].map((z, j) => (
           <group key={`row-${j}`}>
              <Box args={[18, 0.8, 1.5]} position={[0, -0.1, z]}><meshStandardMaterial color="#4a3018" /></Box>
              {[-8, -5, -2, 1, 4, 7].map((x, i) => (
                <group key={`pl-${j}-${i}`} position={[x, 0.3, z]}>
                   <Cylinder args={[0.1, 0.1, 1.5]} position={[0, 0.75, 0]}><meshStandardMaterial color="#16a34a" /></Cylinder>
                   {/* Leaves */}
                   <Box args={[1.2, 0.8, 1.2]} position={[0, 1.2, 0]}><meshStandardMaterial color="#15803d" /></Box>
                   {/* Chilly peppers */}
                   <mesh position={[0.5, 0.8, 0.5]} rotation={[0, 0, Math.PI/4]}><cylinderGeometry args={[0.02, 0.08, 0.3]}/><meshStandardMaterial color="#ef4444" /></mesh>
                   <mesh position={[-0.5, 1.0, -0.5]} rotation={[0, 0, -Math.PI/6]}><cylinderGeometry args={[0.02, 0.08, 0.3]}/><meshStandardMaterial color="#ef4444" /></mesh>
                </group>
              ))}
           </group>
         ))}
      </group>

      {/* Sensor Data Billboard */}
      <group position={[0, 5, 0]}>
        <Billboard text="Soil Temp: 22°C" position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text="Soil Moisture: 58%" position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text="Humidity: 75%" position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text="Water Consumed: 95L" position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>
    </group>
  );
}

// Billboard helper for text
function Billboard({ text, position, color }) {
  const ref = useRef();
  useFrame(({ camera }) => {
    if (ref.current) {
      ref.current.quaternion.copy(camera.quaternion);
    }
  });
  return (
    <group position={position} ref={ref}>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[6, 0.8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
      </mesh>
      <Text position={[0, 0, 0]} fontSize={0.4} color={color} anchorX="center" anchorY="middle">
        {text}
      </Text>
    </group>
  );
}

// --- Main Map Component ---
export default function Map() {
  const { deviceStatusByZone } = useBackend();
  const [is3D, setIs3D] = useState(false);
  const [activeArea, setActiveArea] = useState(1);
  const containerRef = useRef(null);
  const deviceToneByArea = useMemo(() => ({
    1: deviceStatusByZone.zone1?.status === 'online'
      ? { dot: 'bg-[#24A159]', text: 'text-[#24A159]', label: 'Connected', hex: '#24A159' }
      : deviceStatusByZone.zone1?.status === 'offline'
        ? { dot: 'bg-red-500', text: 'text-red-500', label: 'Offline', hex: '#ef4444' }
        : { dot: 'bg-zinc-300', text: 'text-zinc-500', label: 'Unknown', hex: '#a1a1aa' },
    2: deviceStatusByZone.zone2?.status === 'online'
      ? { dot: 'bg-[#24A159]', text: 'text-[#24A159]', label: 'Connected', hex: '#24A159' }
      : deviceStatusByZone.zone2?.status === 'offline'
        ? { dot: 'bg-red-500', text: 'text-red-500', label: 'Offline', hex: '#ef4444' }
        : { dot: 'bg-zinc-300', text: 'text-zinc-500', label: 'Unknown', hex: '#a1a1aa' },
  }), [deviceStatusByZone]);

  // Calendar State
  const [selectedDate, setSelectedDate] = useState('Today');
  
  // Graph State
  const [activeGraphs, setActiveGraphs] = useState({
    temp: true,
    moisture: true,
    humidity: false,
    water: false,
  });

  const toggleGraph = (key) => {
    setActiveGraphs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handle2DAreaClick = (areaId) => {
    setActiveArea(areaId);
    setIs3D(true);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Generate some recent dates
  const today = new Date('2026-04-18');
  const pastDates = Array.from({length: 10}).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (9 - i));
    const isToday = i === 9;
    return {
      label: isToday ? 'Today' : `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`,
      year: d.getFullYear(),
      isToday
    };
  });

  return (
    <main className="flex flex-col lg:flex-row w-full h-full pt-16 lg:pl-20">
      
      {/* Left Sidebar: Area/Sector Cards */}
      <section className="w-full lg:w-96 flex flex-col border-r border-outline-variant/15 bg-surface-container-low overflow-y-auto z-10 sticky top-16" style={{ height: 'calc(100vh - 64px)' }}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">Sectors</h2>
          </div>

          <div className="space-y-4">
            
            {/* Area 1: Greenhouse */}
            <div 
              onClick={() => handle2DAreaClick(1)}
              className={`bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer ${activeArea === 1 && is3D ? 'ring-2 ring-primary/40 shadow-md' : 'border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-on-surface">Area 1</h3>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#24A159]">Greenhouse</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Crop</span>
                  <span className="text-xl font-semibold">Tomato</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Land Area</span>
                  <span className="text-xl font-semibold">100 <span className="text-sm font-normal text-on-surface-variant">m²</span></span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Device Status</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${deviceToneByArea[1].text}`}>
                    <span className={`w-2 h-2 rounded-full ${deviceToneByArea[1].dot}`}></span> {deviceToneByArea[1].label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Irrigation Status</span>
                  <span className="text-sm font-semibold text-[#0ea5e9] mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">water_drop</span> Active
                  </span>
                </div>
              </div>

              {/* Weather strip — Area 1 */}
              <div className="mt-4 pt-4 border-t border-zinc-100">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2.5 block">Microclimate</span>
                <div className="grid grid-cols-4 gap-2">
                  <div className="flex flex-col items-center bg-sky-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-amber-400 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
                    <span className="text-[10px] font-bold text-on-surface">Sunny</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-red-400 text-xl">thermostat</span>
                    <span className="text-[10px] font-bold text-on-surface">24°C</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-blue-400 text-xl">humidity_percentage</span>
                    <span className="text-[10px] font-bold text-on-surface">82%</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-violet-400 text-xl">light_mode</span>
                    <span className="text-[10px] font-bold text-on-surface">Low UV</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Area 2: Open Bed */}
            <div 
              onClick={() => handle2DAreaClick(2)}
              className={`bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer ${activeArea === 2 && is3D ? 'ring-2 ring-primary/40 shadow-md' : 'border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-on-surface">Area 2</h3>
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Open Bed</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Crop</span>
                  <span className="text-xl font-semibold">Chilly</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Land Area</span>
                  <span className="text-xl font-semibold">200 <span className="text-sm font-normal text-on-surface-variant">m²</span></span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Device Status</span>
                  <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${deviceToneByArea[2].text}`}>
                    <span className={`w-2 h-2 rounded-full ${deviceToneByArea[2].dot}`}></span> {deviceToneByArea[2].label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Irrigation Status</span>
                  <span className="text-sm font-semibold text-amber-500 mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">schedule</span> Scheduled
                  </span>
                </div>
              </div>

              {/* Weather strip — Area 2 */}
              <div className="mt-4 pt-4 border-t border-zinc-100">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2.5 block">Outdoor Weather</span>
                <div className="grid grid-cols-4 gap-2">
                  <div className="flex flex-col items-center bg-amber-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-amber-400 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
                    <span className="text-[10px] font-bold text-on-surface">Sunny</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-red-400 text-xl">thermostat</span>
                    <span className="text-[10px] font-bold text-on-surface">27°C</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-cyan-400 text-xl">air</span>
                    <span className="text-[10px] font-bold text-on-surface">2.1 m/s</span>
                  </div>
                  <div className="flex flex-col items-center bg-zinc-50 rounded-xl p-2.5 gap-1">
                    <span className="material-symbols-outlined text-violet-400 text-xl">light_mode</span>
                    <span className="text-[10px] font-bold text-on-surface">UV 5</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main View Area */}
      <section className="flex-1 flex flex-col bg-surface-container-highest overflow-y-auto" style={{ height: 'calc(100vh - 64px)' }}>
        
        {/* Top: Map Canvas Area */}
        <div ref={containerRef} className="relative min-h-[400px] lg:min-h-[50vh] flex-shrink-0 bg-[#e0d8cc] flex flex-col">
          
          {/* Map Controls */}
          <div className="absolute left-4 top-4 z-10 flex gap-2">
            <button 
              onClick={() => setIs3D(!is3D)} 
              className="bg-white/90 backdrop-blur-sm shadow-md rounded-xl px-4 py-2 font-bold text-sm text-on-surface hover:bg-white"
            >
              {is3D ? 'Switch to 2D' : 'Switch to 3D'}
            </button>
          </div>
          
          <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
            <button onClick={toggleFullscreen} className="bg-white/90 backdrop-blur-sm shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface">
              <span className="material-symbols-outlined shrink-0 text-xl">fullscreen</span>
            </button>
            {is3D && (
              <>
                {/* Refresh is just toggling off and on to remount canvas for simplicity */}
                <button onClick={() => { setIs3D(false); setTimeout(() => setIs3D(true), 10); }} className="bg-white/90 backdrop-blur-sm shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface">
                  <span className="material-symbols-outlined shrink-0 text-xl">refresh</span>
                </button>
              </>
            )}
          </div>

          {/* Render Area */}
          <div className="flex-1 w-full relative">
            {!is3D ? (
              // 2D SVG Map View
              <div className="absolute inset-0 w-full h-full p-8 flex items-center justify-center">
                <svg className="w-full h-full max-w-4xl" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d4d4d8" strokeWidth="0.5"/>
                    </pattern>
                    <pattern id="plants-greenhouse" width="20" height="40" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="20" r="6" fill="#15803d" />
                    </pattern>
                    <pattern id="plants-openbed" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M15,5 Q20,15 25,20 Q15,25 5,20 Q10,15 15,5" fill="#16a34a" />
                      <circle cx="18" cy="18" r="2" fill="#ef4444" />
                    </pattern>
                  </defs>
                  
                  <rect width="1000" height="600" fill="url(#grid)" />
                  
                  {/* Road/Path */}
                  <path d="M 450,0 L 550,0 L 550,600 L 450,600 Z" fill="#e7e5e4" />

                  {/* Area 1: Greenhouse */}
                  <g onClick={() => handle2DAreaClick(1)} className="cursor-pointer hover:opacity-90 transition-opacity">
                    <rect x="50" y="100" width="350" height="400" fill="#f0fdfa" stroke="#0ea5e9" strokeWidth="4" />
                    <rect x="60" y="110" width="330" height="380" fill="url(#plants-greenhouse)" />
                    <circle cx="85" cy="135" r="8" fill={deviceToneByArea[1].hex} />
                    {/* Roof lines */}
                    <line x1="50" y1="300" x2="400" y2="300" stroke="#0ea5e9" strokeWidth="6" opacity="0.4" />
                    <line x1="225" y1="100" x2="225" y2="500" stroke="#0ea5e9" strokeWidth="6" opacity="0.4" />
                    
                    <rect x="150" y="270" width="150" height="60" rx="8" fill="white" stroke="#e4e4e7" strokeWidth="2" style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }} />
                    <text x="225" y="300" textAnchor="middle" dominantBaseline="middle" fill="#0ea5e9" fontWeight="bold" fontSize="24">Area 1</text>
                    <text x="225" y="320" textAnchor="middle" fill="#52525b" fontSize="14">Greenhouse (Tomato)</text>
                  </g>

                  {/* Area 2: Open Bed */}
                  <g onClick={() => handle2DAreaClick(2)} className="cursor-pointer hover:opacity-90 transition-opacity">
                    <rect x="600" y="50" width="350" height="500" fill="#fef3c7" stroke="#d97706" strokeWidth="4" />
                    <rect x="610" y="60" width="330" height="480" fill="url(#plants-openbed)" opacity="0.8" />
                    <circle cx="635" cy="85" r="8" fill={deviceToneByArea[2].hex} />
                    {/* Soil Rows */}
                    <line x1="650" y1="50" x2="650" y2="550" stroke="#92400e" strokeWidth="4" opacity="0.3" />
                    <line x1="720" y1="50" x2="720" y2="550" stroke="#92400e" strokeWidth="4" opacity="0.3" />
                    <line x1="790" y1="50" x2="790" y2="550" stroke="#92400e" strokeWidth="4" opacity="0.3" />
                    <line x1="860" y1="50" x2="860" y2="550" stroke="#92400e" strokeWidth="4" opacity="0.3" />
                    <line x1="930" y1="50" x2="930" y2="550" stroke="#92400e" strokeWidth="4" opacity="0.3" />

                    <rect x="700" y="270" width="150" height="60" rx="8" fill="white" stroke="#e4e4e7" strokeWidth="2" style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }} />
                    <text x="775" y="300" textAnchor="middle" dominantBaseline="middle" fill="#d97706" fontWeight="bold" fontSize="24">Area 2</text>
                    <text x="775" y="320" textAnchor="middle" fill="#52525b" fontSize="14">Open Bed (Chilly)</text>
                  </g>

                </svg>
              </div>
            ) : (
              // 3D Three.js View
              <Canvas camera={{ position: [0, 8, 12], fov: 50 }} style={{ width: '100%', height: '100%' }}>
                <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
                {activeArea === 1 ? <GreenhouseScene /> : <OpenBedScene />}
              </Canvas>
            )}
          </div>
        </div>

        {/* ===== Calendar Bar ===== */}
        <div className="bg-white border-t border-zinc-200 px-4 py-2.5 flex items-center gap-2 shrink-0 relative z-20">
          <label className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors shrink-0 cursor-pointer flex items-center justify-center relative" title="Pick a date">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">calendar_today</span>
            <input type="date" className="absolute opacity-0 w-0 h-0" onChange={(e) => {
               if(e.target.value) {
                 const d = new Date(e.target.value);
                 setSelectedDate(`${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`);
               }
            }} />
          </label>

          <div className="flex items-center gap-1 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {pastDates.map((d, i) => (
              <button
                key={i}
                onClick={() => setSelectedDate(d.label)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  selectedDate === d.label
                    ? 'bg-zinc-900 text-white'
                    : 'text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

        </div>

        {/* ===== Graph Section ===== */}
        <div className="flex-1 bg-white p-6 flex flex-col min-h-[350px]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h4 className="text-lg font-bold text-on-surface">Telemetry Insight: Area {activeArea} <span className="text-sm font-normal text-on-surface-variant ml-2">({selectedDate})</span></h4>
            <div className="flex flex-wrap gap-2 items-center">
              
              <button onClick={() => toggleGraph('temp')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${activeGraphs.temp ? 'bg-green-50 border-green-200' : 'bg-surface-container-high border-outline-variant/10 opacity-70'}`}>
                <span className="w-2 h-2 rounded-full bg-[#24A159]"></span>
                <span className="text-[10px] font-bold uppercase tracking-tighter">Soil Temp</span>
              </button>
              
              <button onClick={() => toggleGraph('moisture')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${activeGraphs.moisture ? 'bg-primary/5 border-primary/20' : 'bg-surface-container-high border-outline-variant/10 opacity-70'}`}>
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                <span className="text-[10px] font-bold uppercase tracking-tighter">Soil Moisture</span>
              </button>
              
              <button onClick={() => toggleGraph('humidity')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${activeGraphs.humidity ? 'bg-orange-50 border-orange-200' : 'bg-surface-container-high border-outline-variant/10 opacity-70'}`}>
                <span className="w-2 h-2 rounded-full bg-orange-400"></span>
                <span className="text-[10px] font-bold uppercase tracking-tighter">Humidity</span>
              </button>
              
              <button onClick={() => toggleGraph('water')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${activeGraphs.water ? 'bg-sky-50 border-sky-200' : 'bg-surface-container-high border-outline-variant/10 opacity-70'}`}>
                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                <span className="text-[10px] font-bold uppercase tracking-tighter">Water Consumed</span>
              </button>
              
            </div>
          </div>

          {/* Graph Container */}
          <div className="flex-1 flex gap-3 relative min-h-[200px]">
             {/* Y-axis labels */}
             <div className="flex flex-col justify-between text-[10px] text-on-surface-variant font-medium pr-1 py-1 shrink-0 h-full">
                <span>100</span>
                <span>80</span>
                <span>60</span>
                <span>40</span>
                <span>20</span>
                <span>0</span>
              </div>
              
              <div className="flex-1 relative h-full">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                  {/* Grid Lines */}
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="0" y2="0" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="40" y2="40" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="80" y2="80" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="120" y2="120" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="160" y2="160" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="200" y2="200" />

                  {/* Draw selected graphs based on state */}
                  {/* Values mapped roughly 0=200px (bottom), 100=0px (top) */}
                  
                  {activeGraphs.moisture && (
                    <>
                      <path d="M0,100 Q80,90 150,110 T300,80 T450,100 T600,70 T750,90 T900,60 T1000,80 V200 H0 Z" fill="rgba(0,106,54,0.08)" />
                      <path d="M0,100 Q80,90 150,110 T300,80 T450,100 T600,70 T750,90 T900,60 T1000,80" fill="none" className="stroke-primary stroke-[2.5]" strokeLinecap="round" />
                    </>
                  )}

                  {activeGraphs.temp && (
                    <path d="M0,160 Q100,150 200,155 T400,140 T600,155 T800,145 T1000,150" fill="none" className="stroke-[#24A159] stroke-2" strokeLinecap="round" />
                  )}

                  {activeGraphs.humidity && (
                    <path d="M0,40 Q150,30 300,50 T600,20 T800,40 T1000,30" fill="none" className="stroke-orange-400 stroke-2 stroke-dasharray-[4,4]" strokeLinecap="round" />
                  )}

                  {activeGraphs.water && (
                     <>
                      <path d="M0,180 Q100,100 200,170 T400,80 T600,160 T800,90 T1000,180 V200 H0 Z" fill="rgba(56,189,248,0.15)" />
                      <path d="M0,180 Q100,100 200,170 T400,80 T600,160 T800,90 T1000,180" fill="none" className="stroke-sky-400 stroke-2" strokeLinecap="round" />
                     </>
                  )}
                </svg>
              </div>
          </div>
          
          {/* X-axis time labels */}
          <div className="flex justify-between mt-2 text-[10px] text-on-surface-variant font-medium pl-8">
            <span>00:00</span>
            <span>04:00</span>
            <span>08:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
            <span>23:59</span>
          </div>

        </div>

      </section>
    </main>
  );
}
