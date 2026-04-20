import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sky, Text } from '@react-three/drei';
import './Map.css';

// --- 3D Components ---

// Greenhouse Area 1
function GreenhouseScene({ irrigationActive }) {
  return (
    <group>
      <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0} azimuth={0.25} />
      <ambientLight intensity={0.45} />
      <hemisphereLight skyColor="#dbeafe" groundColor="#94a3b8" intensity={0.7} />
      <directionalLight position={[10, 10, 5]} intensity={1.2} castShadow />
      <spotLight position={[0, 12, 10]} angle={0.4} intensity={0.8} penumbra={0.5} castShadow />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.96, 0]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#eff6ff" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[26, 0.18, 26]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} metalness={0.2} />
      </mesh>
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
              <Cylinder args={[0.06, 0.06, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#2f6f36" roughness={0.7} /></Cylinder>
              {[0, 1, 2].map((leafIndex) => (
                <Box
                  key={leafIndex}
                  args={[0.2, 0.7, 0.36]}
                  position={[Math.sin(leafIndex * 2.2) * 0.28, 1.6, Math.cos(leafIndex * 2.2) * 0.12]}
                  rotation={[0.1, leafIndex * 2.1, 0.5]}
                >
                  <meshStandardMaterial color={leafIndex === 1 ? '#4ade80' : '#16a34a'} roughness={0.35} metalness={0.05} />
                </Box>
              ))}
              <mesh position={[0, 2.25, 0]}>
                <sphereGeometry args={[0.18, 12, 12]} />
                <meshStandardMaterial color="#ec4444" roughness={0.35} metalness={0.05} />
              </mesh>
           </group>
         ))}

         {/* Row 2 */}
         <Box args={[10, 0.5, 1]} position={[0, 0, -2]}><meshStandardMaterial color="#5c4033" /></Box>
         {[-4, -2, 0, 2, 4].map((x, i) => (
           <group key={`r2-${i}`} position={[x, 0.5, -2]}>
              <Cylinder args={[0.06, 0.06, 2]} position={[0, 1, 0]}><meshStandardMaterial color="#2f6f36" roughness={0.7} /></Cylinder>
              {[0, 1, 2].map((leafIndex) => (
                <Box
                  key={leafIndex}
                  args={[0.2, 0.7, 0.36]}
                  position={[Math.sin(leafIndex * 2.2) * 0.28, 1.6, Math.cos(leafIndex * 2.2) * 0.12]}
                  rotation={[0.1, leafIndex * 2.1, 0.5]}
                >
                  <meshStandardMaterial color={leafIndex === 1 ? '#4ade80' : '#16a34a'} roughness={0.35} metalness={0.05} />
                </Box>
              ))}
              <mesh position={[0, 2.25, 0]}>
                <sphereGeometry args={[0.18, 12, 12]} />
                <meshStandardMaterial color="#ec4444" roughness={0.35} metalness={0.05} />
              </mesh>
           </group>
         ))}
      </group>

      {irrigationActive && (
        <group>
          <group>
            <IrrigationSpray position={[-2.2, 2.4, 2]} delay={0} />
            <IrrigationSpray position={[2.2, 2.4, 2]} delay={0.5} />
            <IrrigationSpray position={[-2.2, 2.4, -2]} delay={1.0} />
            <IrrigationSpray position={[2.2, 2.4, -2]} delay={1.5} />
          </group>
          {[[-4, 1.6], [-2, 1.6], [0, 1.6], [2, 1.6], [4, 1.6], [-4, -2.4], [-2, -2.4], [0, -2.4], [2, -2.4], [4, -2.4]].map((pos, idx) => (
            <RootWater key={`root-water-${idx}`} position={[pos[0], 0.05, pos[1]]} delay={idx * 0.25} />
          ))}
          <SoilStreaks positions={[[-2.2, 2], [2.2, 2], [-2.2, -2], [2.2, -2]]} />
        </group>
      )}

      {/* Sensor Data Billboard */}
      <group position={[0, 7, 0]}>
        <Billboard text="Soil Temp: 24°C" position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text="Soil Moisture: 65%" position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text="Humidity: 82%" position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text="Water Consumed: 128L" position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>

      <group position={[10, 7.5, -3]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[4, 2.4, 0.12]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.95} roughness={0.3} metalness={0.1} />
        </mesh>
        <Text position={[-1.8, 0.7, 0.08]} fontSize={0.2} color="#0f172a" anchorX="left" anchorY="middle">
          Greenhouse Analytics
        </Text>
        <Text position={[-1.8, 0.2, 0.08]} fontSize={0.16} color="#334155" anchorX="left" anchorY="middle">
          Temp 24°C  |  Humidity 82%
        </Text>
        <Text position={[-1.8, -0.3, 0.08]} fontSize={0.16} color="#334155" anchorX="left" anchorY="middle">
          Moisture 65% | Water 128L
        </Text>
      </group>

      <ScenePanel
        title="Greenhouse Summary"
        metrics={[
          { label: 'Temp', value: '24°C', color: '#ef4444' },
          { label: 'Moisture', value: '65%', color: '#0ea5e9' },
          { label: 'Humidity', value: '82%', color: '#f97316' },
          { label: 'Water', value: '128L', color: '#0ea5e9' },
        ]}
      />
    </group>
  );
}

// Open Bed Area 2
function OpenBedScene({ irrigationActive }) {
  return (
    <group>
      <Sky distance={450000} sunPosition={[10, 5, 10]} inclination={0.2} azimuth={0.25} />
      <ambientLight intensity={0.5} />
      <hemisphereLight skyColor="#f8fafc" groundColor="#94a3b8" intensity={0.65} />
      <directionalLight position={[5, 10, 5]} intensity={1.1} castShadow />
      <spotLight position={[0, 12, 8]} angle={0.38} intensity={0.8} penumbra={0.5} castShadow />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.96, 0]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#eff6ff" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[26, 0.18, 26]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Ground Surface - Dirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[25, 25]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Plant Rows (Chilly) */}
      <group position={[0, 0, 0]}>
         {[-6, -2, 2, 6].map((z, j) => (
           <group key={`row-${j}`}>
              <Box args={[18, 0.8, 1.5]} position={[0, -0.1, z]}><meshStandardMaterial color="#4a3018" roughness={0.9} /></Box>
              {[-8, -5, -2, 1, 4, 7].map((x, i) => (
                <group key={`pl-${j}-${i}`} position={[x, 0.3, z]}>
                   <Cylinder args={[0.05, 0.05, 1.5]} position={[0, 0.75, 0]}><meshStandardMaterial color="#2f6f36" roughness={0.7} /></Cylinder>
                   {[0, 1, 2].map((leafIndex) => (
                     <Box
                       key={leafIndex}
                       args={[0.16, 0.6, 0.3]}
                       position={[Math.sin(leafIndex * 2.3) * 0.16, 1.05, Math.cos(leafIndex * 2.3) * 0.07]}
                       rotation={[0.15, leafIndex * 2.1, 0.48]}
                     >
                       <meshStandardMaterial color={leafIndex === 1 ? '#4ade80' : '#16a34a'} roughness={0.35} metalness={0.02} />
                     </Box>
                   ))}
                   <group position={[0, 1.4, 0]}>
                     <mesh position={[0.12, 0, 0]}>
                       <sphereGeometry args={[0.07, 10, 10]} />
                       <meshStandardMaterial color="#f97316" roughness={0.3} />
                     </mesh>
                     <mesh position={[-0.12, 0.08, 0.08]}>
                       <sphereGeometry args={[0.07, 10, 10]} />
                       <meshStandardMaterial color="#f97316" roughness={0.3} />
                     </mesh>
                   </group>
                </group>
              ))}
           </group>
         ))}
      </group>

      {irrigationActive && (
        <group>
          <group>
            <IrrigationSpray position={[-3.2, 2.0, -1]} delay={0} />
            <IrrigationSpray position={[0, 2.0, -1]} delay={0.5} />
            <IrrigationSpray position={[3.2, 2.0, -1]} delay={1.0} />
          </group>
          {[-6, -2, 2, 6].flatMap((z) => [-8, -2, 4].map((x) => [x, z])).map((pos, idx) => (
            <RootWater key={`openbed-water-${idx}`} position={[pos[0], 0.05, pos[1]]} delay={idx * 0.2} />
          ))}
          <SoilStreaks positions={[[-3.2, -1], [0, -1], [3.2, -1]]} />
        </group>
      )}

      {/* Sensor Data Billboard */}
      <group position={[0, 5, 0]}>
        <Billboard text="Soil Temp: 22°C" position={[0, 1.5, 0]} color="#ef4444" />
        <Billboard text="Soil Moisture: 58%" position={[0, 0.5, 0]} color="#3b82f6" />
        <Billboard text="Humidity: 75%" position={[0, -0.5, 0]} color="#f97316" />
        <Billboard text="Water Consumed: 95L" position={[0, -1.5, 0]} color="#0ea5e9" />
      </group>

      <ScenePanel
        title="Open Bed Summary"
        metrics={[
          { label: 'Temp', value: '22°C', color: '#ef4444' },
          { label: 'Moisture', value: '58%', color: '#0ea5e9' },
          { label: 'Humidity', value: '75%', color: '#f97316' },
          { label: 'Water', value: '95L', color: '#0ea5e9' },
        ]}
      />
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
        <meshStandardMaterial color="#ffffff" transparent opacity={0.92} roughness={0.5} />
      </mesh>
      <Text position={[0, 0, 0]} fontSize={0.35} color={color} anchorX="center" anchorY="middle">
        {text}
      </Text>
    </group>
  );
}

function IrrigationSpray({ position, delay = 0 }) {
  const streamRef = useRef();
  const coneRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 2 + delay;
    const height = 2.0 + Math.sin(t) * 0.35;
    const opacity = 0.55 + Math.sin(t * 1.7) * 0.15;
    if (streamRef.current) {
      streamRef.current.scale.y = height;
      streamRef.current.material.opacity = Math.min(0.85, Math.max(0.35, opacity));
      streamRef.current.material.emissiveIntensity = Math.max(0.8, opacity);
    }
    if (coneRef.current) {
      coneRef.current.material.opacity = Math.min(0.7, Math.max(0.3, opacity - 0.05));
      coneRef.current.material.emissiveIntensity = Math.max(0.6, opacity - 0.05);
    }
  });

  return (
    <group position={position}>
      <mesh ref={streamRef}>
        <cylinderGeometry args={[0.16, 0.1, 2.0, 16]} />
        <meshStandardMaterial color="#60a5fa" transparent opacity={0.55} emissive="#60a5fa" emissiveIntensity={1.1} roughness={0.12} metalness={0.18} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshStandardMaterial color="#93c5fd" emissive="#93c5fd" emissiveIntensity={0.9} roughness={0.15} />
      </mesh>
      <mesh ref={coneRef} position={[0, -0.85, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.2, 0.7, 16]} />
        <meshStandardMaterial color="#93c5fd" transparent opacity={0.45} emissive="#93c5fd" emissiveIntensity={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

function RootWater({ position, delay = 0 }) {
  const waterRef = useRef();
  const glowRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 3 + delay;
    const scale = 1.0 + Math.sin(t) * 0.14;
    const opacity = 0.48 + Math.sin(t * 1.4) * 0.15;
    if (waterRef.current) {
      waterRef.current.scale.set(scale, 1, scale);
      waterRef.current.material.opacity = Math.max(0.25, Math.min(0.65, opacity));
      waterRef.current.material.emissiveIntensity = Math.max(0.7, opacity + 0.2);
    }
    if (glowRef.current) {
      glowRef.current.material.opacity = Math.max(0.18, Math.min(0.55, opacity - 0.1));
      glowRef.current.material.emissiveIntensity = Math.max(0.6, opacity + 0.1);
    }
  });

  return (
    <group position={position}>
      <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 32]} />
        <meshStandardMaterial color="#60a5fa" transparent opacity={0.28} emissive="#60c5ff" emissiveIntensity={0.9} roughness={0.05} metalness={0.08} side={2} />
      </mesh>
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 32]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.55} emissive="#60a5fa" emissiveIntensity={1.0} roughness={0.08} metalness={0.1} side={2} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color="#93c5fd" transparent opacity={0.75} emissive="#bfdbfe" emissiveIntensity={0.8} roughness={0.18} />
      </mesh>
    </group>
  );
}

function SoilStreaks({ positions }) {
  return (
    <group>
      {positions.map((sprinklerPos, idx) => (
        <group key={`streak-${idx}`}>
          {/* Main streak from sprinkler to plant row */}
          <mesh position={[sprinklerPos[0], 0.02, sprinklerPos[1] + 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.15, 3.0]} />
            <meshStandardMaterial color="#60a5fa" transparent opacity={0.4} emissive="#60a5fa" emissiveIntensity={0.8} roughness={0.1} metalness={0.05} />
          </mesh>
          {/* Secondary streaks branching out */}
          <mesh position={[sprinklerPos[0] - 0.8, 0.02, sprinklerPos[1] + 1.2]} rotation={[-Math.PI / 2, 0.3, 0]}>
            <planeGeometry args={[0.08, 2.2]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} emissive="#93c5fd" emissiveIntensity={0.6} roughness={0.12} metalness={0.03} />
          </mesh>
          <mesh position={[sprinklerPos[0] + 0.8, 0.02, sprinklerPos[1] + 1.2]} rotation={[-Math.PI / 2, -0.3, 0]}>
            <planeGeometry args={[0.08, 2.2]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} emissive="#93c5fd" emissiveIntensity={0.6} roughness={0.12} metalness={0.03} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ScenePanel({ title, metrics }) {
  return (
    <group position={[0, 6.2, -6]}> 
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[9.2, 4.6, 0.16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.32} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.8, 0.08]}>
        <boxGeometry args={[9.0, 1.0, 0.06]} />
        <meshStandardMaterial color="#eff6ff" roughness={0.45} metalness={0.05} />
      </mesh>
      <Text position={[-4.3, 1.8, 0.09]} fontSize={0.32} color="#0f172a" anchorX="left" anchorY="middle">
        {title}
      </Text>
      {metrics.map((metric, index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        return (
          <group key={metric.label} position={[-3.9 + col * 3.9, 0.45 - row * 0.95, 0.09]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[3.5, 0.86, 0.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} metalness={0.05} />
            </mesh>
            <Text position={[-1.6, 0.2, 0.08]} fontSize={0.18} color="#64748b" anchorX="left" anchorY="middle">
              {metric.label}
            </Text>
            <Text position={[-1.6, -0.24, 0.08]} fontSize={0.26} color={metric.color} anchorX="left" anchorY="middle">
              {metric.value}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

// Leaflet Map Component using CDN
function LeafletMap({ activeArea, onAreaClick, provider = 'leaflet' }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRefs = useRef([]);

  const sensorData = [
    {
      id: 1,
      name: 'Area 1: Greenhouse',
      crop: 'Tomato',
      lat: 6.795500,
      lng: 79.900700,
      temperature: 24,
      moisture: 65,
      humidity: 82,
      waterUsed: 128,
      status: 'Connected',
      irrigationStatus: 'Active',
      color: '#0ea5e9',
      emoji: '🌱'
    },
    {
      id: 2,
      name: 'Area 2: Open Bed',
      crop: 'Chilly',
      lat: 6.795590,
      lng: 79.900790,
      temperature: 22,
      moisture: 58,
      humidity: 75,
      waterUsed: 95,
      status: 'Connected',
      irrigationStatus: 'Scheduled',
      color: '#d97706',
      emoji: '🌶️'
    }
  ];

  const irrigationZones = [
    {
      id: 1,
      center: [6.795500, 79.900700],
      radius: 1,
      areaName: 'Area 1 Irrigation Zone',
      efficiency: 92
    },
    {
      id: 2,
      center: [6.795590, 79.900790],
      radius: 1,
      areaName: 'Area 2 Irrigation Zone',
      efficiency: 88
    }
  ];

  useEffect(() => {
    // Dynamically load Leaflet from CDN
    if (typeof window.L === 'undefined') {
      // Load CSS
      const leafletCSS = document.createElement('link');
      leafletCSS.rel = 'stylesheet';
      leafletCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(leafletCSS);

      // Load JS
      const leafletJS = document.createElement('script');
      leafletJS.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      leafletJS.async = true;
      leafletJS.onload = () => initMap();
      document.head.appendChild(leafletJS);
    } else {
      initMap();
    }

    function initMap() {
      if (!mapRef.current || mapInstanceRef.current) return;

      const L = window.L;
      const map = L.map(mapRef.current).setView([6.795545, 79.900745], 20);

      const tileUrl = provider === 'google'
        ? 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const attribution = provider === 'google'
        ? '&copy; Google'
        : '&copy; OpenStreetMap contributors';

      L.tileLayer(tileUrl, {
        attribution,
        maxZoom: 21,
      }).addTo(map);

      // Add irrigation zones
      irrigationZones.forEach(zone => {
        L.circle(zone.center, {
          color: zone.id === 1 ? '#0ea5e9' : '#d97706',
          fillColor: zone.id === 1 ? '#0ea5e9' : '#d97706',
          fillOpacity: 0.1,
          weight: 2,
          dashArray: '5, 5'
        }).addTo(map).bindPopup(`
          <div class="leaflet-popup-card">
            <p class="popup-title">${zone.areaName}</p>
            <p class="popup-subtitle">Radius: <span class="popup-emphasis">${zone.radius}m</span></p>
            <p class="popup-subtitle">Efficiency: <span class="popup-emphasis">${zone.efficiency}%</span></p>
          </div>
        `);
      });

      // Add sensor markers
      sensorData.forEach(sensor => {
        const markerIcon = L.divIcon({
          className: 'custom-marker',
          html: `<div style="
            background-color: ${sensor.color};
            width: 40px;
            height: 40px;
            border-radius: 50%;
            border: 3px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          ">${sensor.emoji}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
          popupAnchor: [0, -20],
        });

        const popupContent = `
          <div class="leaflet-popup-card">
            <div class="leaflet-popup-header">
              <p class="popup-title">${sensor.name}</p>
              <p class="popup-subtitle">Crop: <span class="popup-emphasis">${sensor.crop}</span></p>
            </div>
            <div class="popup-metrics-grid">
              <div class="popup-metric-card metric-temp">
                <p class="popup-stat-label">Soil Temp</p>
                <p class="popup-stat-value">${sensor.temperature}°C</p>
              </div>
              <div class="popup-metric-card metric-moisture">
                <p class="popup-stat-label">Moisture</p>
                <p class="popup-stat-value">${sensor.moisture}%</p>
              </div>
              <div class="popup-metric-card metric-humidity">
                <p class="popup-stat-label">Humidity</p>
                <p class="popup-stat-value">${sensor.humidity}%</p>
              </div>
              <div class="popup-metric-card metric-water">
                <p class="popup-stat-label">Water Used</p>
                <p class="popup-stat-value">${sensor.waterUsed}L</p>
              </div>
            </div>
            <div class="popup-detail">
              <p>Status: <span class="popup-detail-value ${sensor.status === 'Connected' ? 'status-connected' : 'status-disconnected'}">${sensor.status}</span></p>
              <p>Irrigation: <span class="popup-detail-value ${sensor.irrigationStatus === 'Active' ? 'irrigation-active' : 'irrigation-scheduled'}">${sensor.irrigationStatus}</span></p>
            </div>
          </div>
        `;

        const marker = L.marker([sensor.lat, sensor.lng], { icon: markerIcon })
          .addTo(map)
          .bindPopup(popupContent)
          .on('click', () => onAreaClick(sensor.id));

        markerRefs.current.push({ id: sensor.id, marker });
      });

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRefs.current = [];
      }
    };
  }, [provider]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const selectedSensor = sensorData.find(sensor => sensor.id === activeArea);
    if (!selectedSensor) return;

    mapInstanceRef.current.setView([selectedSensor.lat, selectedSensor.lng], 20, {
      animate: true,
      duration: 0.6,
    });

    const selectedMarker = markerRefs.current.find(item => item.id === activeArea);
    if (selectedMarker) {
      selectedMarker.marker.openPopup();
    }
  }, [activeArea]);

  return (
    <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden border border-outline-variant/15" style={{ minHeight: '100%' }} />
  );
}

// --- Main Map Component ---
export default function Map() {
  const [is3D, setIs3D] = useState(false);
  const [activeArea, setActiveArea] = useState(1);
  const containerRef = useRef(null);

  // Calendar State
  const [selectedDate, setSelectedDate] = useState('Today');
  
  // Graph State - now with primary selection
  const [activeGraphs, setActiveGraphs] = useState({
    temp: true,
    moisture: false,
    humidity: false,
    water: false,
  });

  const [primaryMetric, setPrimaryMetric] = useState('temp');

  const toggleGraph = (key) => {
    setActiveGraphs(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    // If turning on, make it primary
    if (!activeGraphs[key]) {
      setPrimaryMetric(key);
    }
  };

  const selectPrimaryMetric = (key) => {
    setPrimaryMetric(key);
    // Ensure the primary metric is visible
    setActiveGraphs(prev => ({
      ...prev,
      [key]: true
    }));
  };

  const handleAreaSelect = (areaId) => {
    setActiveArea(areaId);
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

  const irrigationStatuses = {
    1: 'Active',
    2: 'Scheduled',
  };
  const isIrrigationActive = irrigationStatuses[activeArea] === 'Active';

  // Generate some recent dates using the current system date
  const today = new Date();
  const formattedToday = today.toISOString().split('T')[0];
  const pastDates = Array.from({length: 10}).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (9 - i));
    const isToday = i === 9;
    return {
      label: isToday ? 'Today' : `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`,
      year: d.getFullYear(),
      isToday,
      iso: d.toISOString().split('T')[0]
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
              onClick={() => handleAreaSelect(1)}
              className={`bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer border-l-4 border-[#24A159] ${activeArea === 1 && is3D ? 'ring-2 ring-primary/40 shadow-md' : 'border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-on-surface">Area 1</h3>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#d1fae5] px-3 py-1 text-[11px] font-semibold uppercase text-[#065f46] tracking-[0.18em]">
                    Greenhouse
                  </div>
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
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#ecfdf5] px-3 py-2 text-sm font-semibold text-[#065f46] mt-1">
                    <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span> Connected
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Irrigation Status</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#eff6ff] px-3 py-2 text-sm font-semibold text-[#1d4ed8] mt-1">
                    <span className="material-symbols-outlined text-xs">water_drop</span> Active
                  </span>
                </div>
              </div>
            </div>

            {/* Area 2: Open Bed */}
            <div 
              onClick={() => handleAreaSelect(2)}
              className={`bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer border-l-4 border-amber-500 ${activeArea === 2 && is3D ? 'ring-2 ring-primary/40 shadow-md' : 'border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-on-surface">Area 2</h3>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#fff7ed] px-3 py-1 text-[11px] font-semibold uppercase text-[#b45309] tracking-[0.18em]">
                    Open Bed
                  </div>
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
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#ecfdf5] px-3 py-2 text-sm font-semibold text-[#065f46] mt-1">
                    <span className="w-2 h-2 rounded-full bg-[#22c55e]"></span> Connected
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Irrigation Status</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-[#fff7ed] px-3 py-2 text-sm font-semibold text-[#b45309] mt-1">
                    <span className="material-symbols-outlined text-xs">schedule</span> Scheduled
                  </span>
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
          <div className="absolute right-4 top-4 flex flex-col gap-2 pointer-events-auto" style={{ zIndex: 99999 }}>
            <button 
              onClick={() => setIs3D(!is3D)} 
              className="bg-white/90 backdrop-blur-sm shadow-2xl rounded-xl px-4 py-2 font-bold text-sm text-on-surface hover:bg-white"
              style={{ zIndex: 99999 }}
            >
              {is3D ? 'Switch to 2D' : 'Switch to 3D'}
            </button>
            <button onClick={toggleFullscreen} className="bg-white/90 backdrop-blur-sm shadow-2xl w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface" style={{ zIndex: 99999 }}>
              <span className="material-symbols-outlined shrink-0 text-xl">fullscreen</span>
            </button>
            {is3D && (
              <button onClick={() => { setIs3D(false); setTimeout(() => setIs3D(true), 10); }} className="bg-white/90 backdrop-blur-sm shadow-2xl w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface" style={{ zIndex: 99999 }}>
                <span className="material-symbols-outlined shrink-0 text-xl">refresh</span>
              </button>
            )}
          </div>

          {/* Render Area */}
          <div className="flex-1 w-full relative">
            {!is3D ? (
              <LeafletMap activeArea={activeArea} onAreaClick={handleAreaSelect} provider="google" />
            ) : (
              <Canvas className="map-3d-canvas" camera={{ position: [0, 8, 12], fov: 50 }}>
                <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
                {activeArea === 1 ? <GreenhouseScene irrigationActive={isIrrigationActive} /> : <OpenBedScene irrigationActive={isIrrigationActive} />}
              </Canvas>
            )}
          </div>
        </div>

        {/* ===== Calendar Bar ===== */}
        <div className="bg-white border-t border-b border-zinc-200 px-4 py-3 flex items-center gap-3 shrink-0 overflow-x-auto relative z-20">
          <label className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors shrink-0 cursor-pointer flex items-center justify-center">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">calendar_today</span>
            {/* Hidden native date picker */}
            <input type="date" value={formattedToday} className="absolute opacity-0 w-0 h-0" onChange={(e) => {
               if(e.target.value) {
                 const d = new Date(e.target.value);
                 setSelectedDate(`${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`);
               }
            }} />
          </label>
          <button className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors shrink-0">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">chevron_left</span>
          </button>

          <div className="flex items-center gap-1 flex-1 overflow-x-auto scroller-hide-scrollbars">
            {pastDates.map((d, i) => (
              <button
                key={i}
                onClick={() => setSelectedDate(d.label)}
                className={`flex flex-col items-center px-3 py-1.5 rounded-lg transition-all shrink-0 ${
                  selectedDate === d.label
                    ? 'bg-primary text-white font-bold'
                    : 'hover:bg-surface-container-high text-on-surface-variant'
                }`}
              >
                <span className="text-xs font-semibold">{d.label}</span>
                <span className="text-[9px] opacity-70">{d.year}</span>
              </button>
            ))}
          </div>

          <button className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors shrink-0">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">chevron_right</span>
          </button>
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
             {/* Y-axis for primary metric only */}
             <div className="flex flex-col justify-between text-[10px] text-on-surface-variant font-medium pr-1 py-1 shrink-0 h-full">
                {primaryMetric === 'temp' ? (
                  <>
                    <span>50°C</span>
                    <span>40°C</span>
                    <span>30°C</span>
                    <span>20°C</span>
                    <span>10°C</span>
                    <span>0°C</span>
                  </>
                ) : primaryMetric === 'moisture' ? (
                  <>
                    <span>100%</span>
                    <span>80%</span>
                    <span>60%</span>
                    <span>40%</span>
                    <span>20%</span>
                    <span>0%</span>
                  </>
                ) : primaryMetric === 'humidity' ? (
                  <>
                    <span>100%</span>
                    <span>80%</span>
                    <span>60%</span>
                    <span>40%</span>
                    <span>20%</span>
                    <span>0%</span>
                  </>
                ) : primaryMetric === 'water' ? (
                  <>
                    <span>200L</span>
                    <span>160L</span>
                    <span>120L</span>
                    <span>80L</span>
                    <span>40L</span>
                    <span>0L</span>
                  </>
                ) : (
                  <>
                    <span>100</span>
                    <span>80</span>
                    <span>60</span>
                    <span>40</span>
                    <span>20</span>
                    <span>0</span>
                  </>
                )}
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
                  {/* All values normalized to 0-100 scale for display, actual ranges shown in reference */}
                  
                  {activeGraphs.moisture && (
                    <>
                      <path d="M0,20 Q80,30 150,10 T300,40 T450,20 T600,50 T750,30 T900,60 T1000,40 V200 H0 Z" fill="rgba(0,106,54,0.08)" />
                      <path d="M0,20 Q80,30 150,10 T300,40 T450,20 T600,50 T750,30 T900,60 T1000,40" fill="none" className="stroke-primary stroke-[2.5]" strokeLinecap="round" />
                    </>
                  )}

                  {activeGraphs.temp && (
                    <>
                      <path d="M0,60 Q100,70 200,65 T400,80 T600,65 T800,75 T1000,70" fill="none" className="stroke-[#24A159] stroke-2" strokeLinecap="round" />
                    </>
                  )}

                  {activeGraphs.humidity && (
                    <path d="M0,80 Q150,90 300,70 T600,95 T800,80 T1000,85" fill="none" className="stroke-orange-400 stroke-2 stroke-dasharray-[4,4]" strokeLinecap="round" />
                  )}

                  {activeGraphs.water && (
                     <>
                      <path d="M0,90 Q100,40 200,85 T400,30 T600,80 T800,35 T1000,90 V200 H0 Z" fill="rgba(56,189,248,0.15)" />
                      <path d="M0,90 Q100,40 200,85 T400,30 T600,80 T800,35 T1000,90" fill="none" className="stroke-sky-400 stroke-2" strokeLinecap="round" />
                     </>
                  )}
                </svg>
              </div>
          </div>
          
          {/* X-axis time labels */}
          <div className="flex justify-between mt-2 text-[10px] text-on-surface-variant font-medium pl-32">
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
