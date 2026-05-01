import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sky, Text, OrthographicCamera, useGLTF } from '@react-three/drei';
import { MapContainer, Circle, TileLayer, Tooltip, CircleMarker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import greenhouseModelUrl from '../../GWH.gltf?url';
import { Box3, DoubleSide, Vector3 } from 'three';

// --- 3D Components ---

// Fallback greenhouse if model fails to load
function GreenhouseFallback() {
  return (
    <group>
      <Sky distance={450000} sunPosition={[0, 1, 0]} inclination={0.1} azimuth={0.22} />
      <hemisphereLight intensity={0.55} color="#f3f4f6" groundColor="#9ca3af" />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-10, 20, 0]} intensity={1.6} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#4e6f4a" />
      </mesh>
    </group>
  );
}

function SceneAnimationRig({ children }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 0.35) * 0.08;
    groupRef.current.rotation.y = Math.sin(t * 0.18) * 0.03;
  });

  return <group ref={groupRef}>{children}</group>;
}

function DiscoveryMotion({ children, speed = 1, amplitude = 0.12 }) {
  const ref = useRef(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.rotation.y = Math.sin(t * 0.5) * 0.05;
    ref.current.position.y = Math.sin(t * 0.75) * amplitude;
  });
  return <group ref={ref}>{children}</group>;
}

function TomatoPlant({ position = [0, 0, 0], scale = 1 }) {
  const ref = useRef(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 1.1 + position[0]) * 0.015;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <Cylinder args={[0.04, 0.05, 0.9]} position={[0, 0.45, 0]}>
        <meshStandardMaterial color="#2e7d32" emissive="#123d17" emissiveIntensity={0.25} depthTest={false} />
      </Cylinder>
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshStandardMaterial color="#1b8f3c" depthTest={false} />
      </mesh>
      <mesh position={[0.18, 0.85, 0.12]}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshStandardMaterial color="#1f9b42" depthTest={false} />
      </mesh>
      <mesh position={[-0.2, 0.82, -0.1]}>
        <sphereGeometry args={[0.12, 14, 14]} />
        <meshStandardMaterial color="#197e36" depthTest={false} />
      </mesh>
      <mesh position={[0.12, 0.62, 0.18]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#9f1d1d" emissiveIntensity={0.45} depthTest={false} />
      </mesh>
      <mesh position={[-0.1, 0.58, -0.16]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#9f1d1d" emissiveIntensity={0.45} depthTest={false} />
      </mesh>
    </group>
  );
}

// --- Water Particle (individual droplet with gravity arc) ---
function WaterParticle({ origin, angle, speed, delay, isOn }) {
  const ref = useRef(null);
  const matRef = useRef(null);

  useFrame(({ clock }) => {
    if (!ref.current || !isOn) {
      if (ref.current) ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const t = ((clock.getElapsedTime() - delay) * speed) % 1.8;
    if (t < 0) { ref.current.visible = false; return; }
    const progress = t / 1.8;
    const radAngle = angle * (Math.PI / 180);
    const hSpeed = 0.7 + speed * 0.15;
    ref.current.position.set(
      origin[0] + Math.cos(radAngle) * progress * hSpeed,
      origin[1] + progress * 0.6 - progress * progress * 1.4,
      origin[2] + Math.sin(radAngle) * progress * hSpeed
    );
    const fade = progress < 0.15 ? progress / 0.15 : progress > 0.8 ? (1 - progress) / 0.2 : 1;
    if (matRef.current) matRef.current.opacity = fade * 0.55;
    const s = 0.015 + progress * 0.012;
    ref.current.scale.set(s, s, s);
  });

  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial ref={matRef} color="#7dd3fc" transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

// --- Sprinkler Head with rotating nozzle and spray ---
function SprinklerHead({ position, isOn }) {
  const nozzleRef = useRef(null);
  const coneRef = useRef(null);
  const coneMatRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (nozzleRef.current) {
      nozzleRef.current.rotation.y = isOn ? t * 3.5 : nozzleRef.current.rotation.y;
    }
    if (coneMatRef.current) {
      const pulse = isOn ? 0.08 + Math.sin(t * 6 + position[0]) * 0.04 : 0;
      coneMatRef.current.opacity = pulse;
    }
    if (coneRef.current) {
      coneRef.current.scale.y = isOn ? 0.85 + Math.sin(t * 4) * 0.12 : 0.01;
    }
  });

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 18; i++) {
      arr.push({
        key: `p-${i}`,
        angle: (i / 18) * 360 + Math.random() * 20,
        speed: 0.7 + Math.random() * 0.8,
        delay: Math.random() * 1.8,
      });
    }
    return arr;
  }, []);

  return (
    <group position={position}>
      {/* Sprinkler post */}
      <Cylinder args={[0.025, 0.03, 0.55]} position={[0, 0.275, 0]}>
        <meshStandardMaterial color="#78716c" metalness={0.7} roughness={0.3} />
      </Cylinder>

      {/* Nozzle head */}
      <group ref={nozzleRef} position={[0, 0.58, 0]}>
        <Cylinder args={[0.055, 0.04, 0.07]}>
          <meshStandardMaterial color="#a8a29e" metalness={0.8} roughness={0.2} />
        </Cylinder>
        {/* Nozzle arms */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, i) => (
          <mesh key={`arm-${i}`} position={[Math.cos(rot) * 0.06, 0.02, Math.sin(rot) * 0.06]} rotation={[0, 0, Math.PI / 6 * (i % 2 === 0 ? 1 : -1)]}>
            <boxGeometry args={[0.015, 0.04, 0.015]} />
            <meshStandardMaterial color="#d6d3d1" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Spray cone (transparent volume) */}
      <mesh ref={coneRef} position={[0, 0.25, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.65, 0.55, 24, 1, true]} />
        <meshBasicMaterial ref={coneMatRef} color="#7dd3fc" transparent opacity={0} depthWrite={false} side={DoubleSide} />
      </mesh>

      {/* Water particles */}
      {particles.map((p) => (
        <WaterParticle
          key={p.key}
          origin={[0, 0.56, 0]}
          angle={p.angle}
          speed={p.speed}
          delay={p.delay}
          isOn={isOn}
        />
      ))}
    </group>
  );
}

// --- Ground Splash Ring ---
function GroundSplash({ position, isOn }) {
  const ringRef = useRef(null);
  const matRef = useRef(null);

  useFrame(({ clock }) => {
    if (!ringRef.current || !isOn) {
      if (ringRef.current) ringRef.current.visible = false;
      return;
    }
    ringRef.current.visible = true;
    const t = (clock.getElapsedTime() * 1.2 + position[0] * 2) % 2.0;
    const progress = t / 2.0;
    const scale = 0.08 + progress * 0.45;
    ringRef.current.scale.set(scale, 1, scale);
    if (matRef.current) {
      matRef.current.opacity = progress < 0.2 ? progress * 2 : Math.max(0, 0.35 * (1 - progress));
    }
  });

  return (
    <mesh ref={ringRef} position={[position[0], 0.01, position[2]]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.8, 1, 24]} />
      <meshBasicMaterial ref={matRef} color="#38bdf8" transparent opacity={0} depthWrite={false} side={DoubleSide} />
    </mesh>
  );
}

// --- Water Mist (ambient particles for atmosphere) ---
function WaterMist({ isOn, bounds = { x: 3, z: 2 } }) {
  const groupRef = useRef(null);

  const mistParticles = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      key: `mist-${i}`,
      x: (Math.random() - 0.5) * bounds.x * 2,
      z: (Math.random() - 0.5) * bounds.z * 2,
      yBase: 0.15 + Math.random() * 0.45,
      speed: 0.3 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      size: 0.04 + Math.random() * 0.06,
    }));
  }, [bounds.x, bounds.z]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const p = mistParticles[i];
      if (!p) return;
      child.position.y = p.yBase + Math.sin(t * p.speed + p.phase) * 0.12;
      child.position.x = p.x + Math.sin(t * 0.3 + p.phase) * 0.15;
      const fade = isOn ? 0.12 + Math.sin(t * 1.5 + p.phase) * 0.06 : 0;
      child.material.opacity = fade;
    });
  });

  return (
    <group ref={groupRef}>
      {mistParticles.map((p) => (
        <mesh key={p.key} position={[p.x, p.yBase, p.z]}>
          <sphereGeometry args={[p.size, 6, 6]} />
          <meshBasicMaterial color="#bae6fd" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// --- Irrigation Pipe (visible pipe infrastructure) ---
function IrrigationPipe({ from, to }) {
  const midX = (from[0] + to[0]) / 2;
  const midZ = (from[2] + to[2]) / 2;
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dz, dx);

  return (
    <group position={[midX, from[1], midZ]} rotation={[0, -angle, 0]}>
      <Cylinder args={[0.03, 0.03, length]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#57534e" metalness={0.5} roughness={0.4} />
      </Cylinder>
    </group>
  );
}

// --- Main Irrigation Animation (orchestrator) ---
function IrrigationAnimation({ isOn }) {
  const sprinklerPositions = useMemo(() => [
    [-1.6, 0, 0.4],
    [-0.6, 0, -0.4],
    [0.4, 0, 0.4],
    [1.4, 0, -0.4],
  ], []);

  const splashPositions = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 12; i++) {
      arr.push({
        key: `splash-${i}`,
        pos: [
          (Math.random() - 0.5) * 3.6,
          0,
          (Math.random() - 0.5) * 1.6,
        ],
      });
    }
    return arr;
  }, []);

  return (
    <group position={[0, 0, 0.15]}>
      {/* Main supply pipe along the center */}
      <IrrigationPipe
        from={[-2.2, 0.55, 0]}
        to={[2.2, 0.55, 0]}
      />

      {/* Branch pipes to each sprinkler */}
      {sprinklerPositions.map((pos, i) => (
        <IrrigationPipe
          key={`branch-${i}`}
          from={[pos[0], 0.55, 0]}
          to={[pos[0], 0.55, pos[2]]}
        />
      ))}

      {/* Sprinkler heads */}
      {sprinklerPositions.map((pos, i) => (
        <SprinklerHead key={`sprinkler-${i}`} position={pos} isOn={isOn} />
      ))}

      {/* Ground splash rings */}
      {splashPositions.map((s) => (
        <GroundSplash key={s.key} position={s.pos} isOn={isOn} />
      ))}

      {/* Atmospheric mist */}
      <WaterMist isOn={isOn} bounds={{ x: 2.0, z: 1.0 }} />
    </group>
  );
}

// --- Drip Line Irrigation for Open Bed (Area 2) ---
function DripDrop({ position, isOn, delay = 0 }) {
  const ref = useRef(null);
  const matRef = useRef(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (!isOn) { ref.current.visible = false; return; }
    ref.current.visible = true;
    const t = ((clock.getElapsedTime() + delay) * 0.8) % 1.5;
    const progress = t / 1.5;
    ref.current.position.y = position[1] + 0.6 - progress * 0.85;
    const growShrink = progress < 0.3 ? progress / 0.3 : progress > 0.85 ? (1 - progress) / 0.15 : 1;
    const s = 0.025 * growShrink;
    ref.current.scale.set(1, 1 + progress * 0.8, 1);
    ref.current.scale.multiplyScalar(s / 0.025);
    if (matRef.current) matRef.current.opacity = growShrink * 0.6;
  });

  return (
    <mesh ref={ref} position={position} visible={false}>
      <sphereGeometry args={[0.025, 8, 8]} />
      <meshBasicMaterial ref={matRef} color="#38bdf8" transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function DripLine({ zPos, isOn }) {
  const drops = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      key: `drip-${i}`,
      position: [-7 + i * 2, 0.3, zPos],
      delay: Math.random() * 1.5,
    }));
  }, [zPos]);

  return (
    <group>
      {/* Drip tube */}
      <Cylinder args={[0.02, 0.02, 16]} position={[0, 0.65, zPos]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.6} />
      </Cylinder>
      {/* Drip emitters (small nubs) */}
      {drops.map((d) => (
        <group key={d.key}>
          <mesh position={[d.position[0], 0.6, zPos]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
          </mesh>
          <DripDrop position={d.position} isOn={isOn} delay={d.delay} />
        </group>
      ))}
    </group>
  );
}

function DripLineIrrigation({ isOn }) {
  return (
    <group>
      {[-6, -2, 2, 6].map((z, i) => (
        <DripLine key={`dripline-${i}`} zPos={z} isOn={isOn} />
      ))}
      {/* Ground moisture patches */}
      {[-6, -2, 2, 6].flatMap((z, j) =>
        [-6, -3, 0, 3, 6].map((x, i) => (
          <GroundSplash key={`gm-${j}-${i}`} position={[x, 0, z]} isOn={isOn} />
        ))
      )}
      <WaterMist isOn={isOn} bounds={{ x: 8, z: 6 }} />
    </group>
  );
}

function CameraIntro({ activeArea }) {
  const { camera } = useThree();
  const startRef = useRef(0);
  const doneRef = useRef(false);

  useFrame((_, delta) => {
    if (doneRef.current) return;
    const elapsed = performance.now() - startRef.current;
    const t = Math.min(elapsed / 1400, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const endPos = activeArea === 1 ? [10, 9, 10] : [11, 9, 11];
    const startPos = activeArea === 1 ? [16, 14, 16] : [17, 14, 17];

    camera.position.set(
      startPos[0] + (endPos[0] - startPos[0]) * ease,
      startPos[1] + (endPos[1] - startPos[1]) * ease,
      startPos[2] + (endPos[2] - startPos[2]) * ease,
    );
    camera.lookAt(0, 0.7, 0);
    if (t >= 1) doneRef.current = true;
  });

  React.useEffect(() => {
    startRef.current = performance.now();
    doneRef.current = false;
  }, [activeArea]);

  return null;
}

function NaturalBackdrop() {
  return (
    <group>
      {/* Blue sky dome sphere */}
      <mesh>
        <sphereGeometry args={[300, 32, 32]} />
        <meshBasicMaterial color="#5ba3d9" side={DoubleSide} depthWrite={false} />
      </mesh>
      {/* Soft terrain ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#7a9172" />
      </mesh>
    </group>
  );
}

function RotateHint({ show }) {
  if (!show) return null;
  return (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-4 z-10 bg-white/85 backdrop-blur-md border border-white/70 rounded-xl px-3 py-2 text-xs font-semibold text-[#355e3b] shadow-md animate-pulse">
      Drag to rotate • Scroll to zoom
    </div>
  );
}

// Greenhouse Area 1
function GreenhouseScene({ irrigationOn, showInterior }) {
  const gltf = useGLTF(greenhouseModelUrl);
  const greenhouseData = useMemo(() => {
    const sceneClone = gltf.scene.clone(true);
    sceneClone.traverse((node) => {
      if (node.isMesh) {
        node.material = node.material.clone();
        node.castShadow = true;
        node.receiveShadow = true;

        // Make all greenhouse parts semi-transparent so plants & irrigation inside are visible
        if (node.material) {
          const token = `${node.name} ${node.material.name || ''}`.toLowerCase();
          const isGlassLike = /glass|window|poly|pane|trans/i.test(token) || (node.material.opacity ?? 1) < 0.95;

          if (isGlassLike) {
            node.material.transparent = true;
            node.material.opacity = 0.22;
            node.material.depthWrite = false;
            node.material.depthTest = true;
            node.material.side = DoubleSide;
            node.material.color.set('#b7d6c6');
            node.material.roughness = 0.18;
            node.material.metalness = 0.04;
          } else {
            // Make structural parts translucent so interior is visible
            node.material.transparent = true;
            node.material.opacity = 0.45;
            node.material.depthWrite = false;
            node.material.side = DoubleSide;
          }
        }
      }
    });

    // Normalize unknown source model coordinates (e.g. SketchUp export):
    // center to origin and scale to a predictable scene footprint.
    const box = new Box3().setFromObject(sceneClone);
    const center = new Vector3();
    const size = new Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 8;
    const scale = targetSize / maxDim;
    sceneClone.scale.setScalar(scale);

    // Recompute after scale, then recenter and sit on ground.
    const scaledBox = new Box3().setFromObject(sceneClone);
    const scaledCenter = new Vector3();
    const scaledSize = new Vector3();
    scaledBox.getCenter(scaledCenter);
    scaledBox.getSize(scaledSize);
    sceneClone.position.set(-scaledCenter.x, scaledSize.y * 0.5 - scaledCenter.y, -scaledCenter.z);

    // Set model facing direction for the map camera.
    sceneClone.rotation.y = Math.PI / 2;

    const modelPosition = sceneClone.position.clone();
    const modelRotation = sceneClone.rotation.clone();
    const modelScale = sceneClone.scale.clone();
    sceneClone.position.set(0, 0, 0);
    sceneClone.rotation.set(0, 0, 0);
    sceneClone.scale.set(1, 1, 1);

    return {
      scene: sceneClone,
      width: scaledSize.x,
      depth: scaledSize.z,
      height: scaledSize.y,
      modelPosition,
      modelRotation,
      modelScale,
    };
  }, [gltf.scene]);

  // Plant rows in WORLD space (not model-local) so they're always visible
  const plantRows = useMemo(() => {
    const xCount = 6;
    const xStep = 0.65;
    const xStart = -((xCount - 1) * xStep) / 2;
    const zOffsets = [0.6, -0.6];

    return zOffsets.flatMap((z, rowIdx) =>
      Array.from({ length: xCount }, (_, i) => ({
        key: `tomato-${rowIdx}-${i}`,
        position: [xStart + i * xStep, -0.5, z],
      })),
    );
  }, []);

  return (
    <group>
      <Sky distance={450000} sunPosition={[5, 10, 8]} inclination={0.49} azimuth={0.25} rayleigh={1.2} turbidity={3} mieCoefficient={0.005} mieDirectionalG={0.8} />
      <NaturalBackdrop />
      <hemisphereLight intensity={0.7} color="#87ceeb" groundColor="#9ca3af" />
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 2.2, 0]} intensity={1.8} color="#ffffff" distance={12} />
      <directionalLight position={[-10, 20, 5]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-near={10} shadow-camera-far={50} />

      <fog attach="fog" args={['#87CEEB', 80, 300]} />
      
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#4e6f4a" />
      </mesh>

      {/* Greenhouse View Options */}
      <DiscoveryMotion speed={0.8} amplitude={0.08}>
        <SceneAnimationRig>
          {/* Greenhouse structure (Exterior View) */}
          {!showInterior && (
            <group
              position={greenhouseData.modelPosition}
              rotation={greenhouseData.modelRotation}
              scale={greenhouseData.modelScale}
            >
              <primitive object={greenhouseData.scene} position={[0, 0, 0]} />
            </group>
          )}

          {/* Plants and Irrigation (Interior View) */}
          {showInterior && (
            <>
              {/* Tomato plants placed inside the greenhouse footprint */}
              <group position={[0, -0.5, 0]}>
                {plantRows.map((plant) => (
                  <TomatoPlant key={plant.key} position={plant.position} scale={0.7} />
                ))}
              </group>

              {/* Irrigation inside the greenhouse */}
              <group position={[0, -0.5, 0]}>
                <IrrigationAnimation isOn={irrigationOn} />
              </group>
            </>
          )}
        </SceneAnimationRig>
      </DiscoveryMotion>

    </group>
  );
}
useGLTF.preload(greenhouseModelUrl);

// Open Bed Area 2
function OpenBedScene({ irrigationOn }) {
  return (
    <group>
      <Sky distance={450000} sunPosition={[5, 10, 8]} inclination={0.49} azimuth={0.25} rayleigh={1.2} turbidity={3} mieCoefficient={0.005} mieDirectionalG={0.8} />
      <NaturalBackdrop />
      <hemisphereLight intensity={0.7} color="#87ceeb" groundColor="#a3a3a3" />
      <ambientLight intensity={0.5} />
      <directionalLight position={[-10, 20, 5]} intensity={2.2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-near={10} shadow-camera-far={50} />

      <fog attach="fog" args={['#87CEEB', 80, 300]} />
      
      {/* Ground Surface - Dirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[25, 25]} />
        <meshStandardMaterial color="#6f5a3e" />
      </mesh>

      {/* Plant Rows (Chilly) - Round style */}
      <group position={[0, 0, 0]}>
         {[-6, -2, 2, 6].map((z, j) => (
           <group key={`row-${j}`}>
              <Box args={[18, 0.8, 1.5]} position={[0, -0.1, z]}><meshStandardMaterial color="#4a3018" /></Box>
              {[-8, -5, -2, 1, 4, 7].map((x, i) => (
                <group key={`pl-${j}-${i}`} position={[x, 0.3, z]}>
                   {/* Stem */}
                   <Cylinder args={[0.08, 0.1, 1.5]} position={[0, 0.75, 0]}><meshStandardMaterial color="#16a34a" /></Cylinder>
                   {/* Main canopy - round sphere */}
                   <mesh position={[0, 1.35, 0]}>
                     <sphereGeometry args={[0.55, 16, 16]} />
                     <meshStandardMaterial color="#15803d" />
                   </mesh>
                   {/* Secondary foliage spheres */}
                   <mesh position={[0.3, 1.15, 0.2]}>
                     <sphereGeometry args={[0.3, 14, 14]} />
                     <meshStandardMaterial color="#1a9c4a" />
                   </mesh>
                   <mesh position={[-0.25, 1.1, -0.2]}>
                     <sphereGeometry args={[0.28, 14, 14]} />
                     <meshStandardMaterial color="#178f3e" />
                   </mesh>
                   {/* Chilly peppers */}
                   <mesh position={[0.4, 0.85, 0.35]} rotation={[0, 0, Math.PI/4]}><cylinderGeometry args={[0.02, 0.08, 0.3]}/><meshStandardMaterial color="#ef4444" emissive="#9f1d1d" emissiveIntensity={0.3} /></mesh>
                   <mesh position={[-0.35, 1.0, -0.35]} rotation={[0, 0, -Math.PI/6]}><cylinderGeometry args={[0.02, 0.08, 0.3]}/><meshStandardMaterial color="#ef4444" emissive="#9f1d1d" emissiveIntensity={0.3} /></mesh>
                   <mesh position={[0.15, 0.9, -0.4]} rotation={[0.2, 0, Math.PI/5]}><cylinderGeometry args={[0.02, 0.07, 0.25]}/><meshStandardMaterial color="#dc2626" emissive="#9f1d1d" emissiveIntensity={0.3} /></mesh>
                </group>
              ))}
           </group>
         ))}
      </group>

      {/* Drip Line Irrigation System */}
      <DripLineIrrigation isOn={irrigationOn} />

    </group>
  );
}

const FARM_CENTER = [13.085, 80.225];

const ZONES = [
  {
    id: 'zone-1',
    name: 'Zone 1',
    color: '#16a34a',
    location: 'North Farm Cluster (Dummy)',
    center: [13.0863, 80.2224],
    radius: 260,
    labelDirection: 'top',
    labelOffset: [0, -22],
    components: [
      { id: 'area-1', name: 'Area 1', type: 'greenhouse', center: [13.0867, 80.2222], crop: 'Tomato' },
      { id: 'area-2', name: 'Area 2', type: 'openBed', center: [13.0859, 80.2233], crop: 'Chilly' },
    ],
  },
  {
    id: 'zone-2',
    name: 'Zone 2',
    color: '#d97706',
    location: 'South Farm Cluster (Dummy)',
    center: [13.0814, 80.2291],
    radius: 230,
    labelDirection: 'bottom',
    labelOffset: [0, 22],
    components: [
      { id: 'area-3', name: 'Area 3', type: 'openBed', center: [13.0811, 80.2285], crop: 'Brinjal' },
      { id: 'area-4', name: 'Area 4', type: 'greenhouse', center: [13.0807, 80.2298], crop: 'Capsicum' },
    ],
  },
];

function ZoneComponentDeck({ zone, selectedComponentId, onComponentClick }) {
  if (!zone) {
    return null;
  }

  return (
    <div className="absolute left-4 right-4 bottom-4 z-10 flex flex-wrap gap-3 justify-center">
      {zone.components.map((component) => {
        const isGreenhouse = component.type === 'greenhouse';
        const selected = component.id === selectedComponentId;
        return (
          <button
            key={component.id}
            onClick={() => onComponentClick(component)}
            className={`relative min-w-[180px] rounded-2xl px-4 py-3 text-left transition-all duration-300 border ${
              selected
                ? 'border-sky-300 bg-white shadow-lg scale-[1.03]'
                : 'border-white/70 bg-white/85 hover:bg-white hover:-translate-y-0.5'
            }`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              className={`absolute inset-0 rounded-2xl opacity-85 ${
                isGreenhouse ? 'bg-gradient-to-br from-emerald-100 via-white to-cyan-100' : 'bg-gradient-to-br from-amber-100 via-white to-orange-100'
              }`}
              style={{ transform: 'translateZ(-10px)' }}
            />
            <div className="relative z-10">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{zone.name}</p>
              <p className="text-sm font-bold text-slate-900">{component.name}</p>
              <p className={`text-xs font-semibold mt-1 ${isGreenhouse ? 'text-emerald-700' : 'text-amber-700'}`}>
                {isGreenhouse ? '3D Greenhouse Preview' : '3D Open-Bed Preview'}
              </p>
              <p className="text-[11px] text-slate-600 mt-1">Click to open 2D + 3D view with sensor data</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function AreaImageCard({ zone, area, onToggle3D }) {
  if (!zone || !area) return null;
  const isGreenhouse = area.type === 'greenhouse';
  return (
    <div className="absolute left-1/2 -translate-x-1/2 top-24 z-10 w-[min(560px,calc(100%-2rem))]">
      <div className="rounded-3xl bg-white/95 border border-white/70 shadow-xl overflow-hidden">
        <div className={`h-44 relative ${isGreenhouse ? 'bg-gradient-to-br from-emerald-200 via-emerald-50 to-cyan-200' : 'bg-gradient-to-br from-amber-200 via-amber-50 to-orange-200'}`}>
          <div className="absolute inset-0 p-5">
            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-600">{zone.name} - {area.name}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{isGreenhouse ? '2D Greenhouse Component' : '2D Open-Bed Component'}</p>
            <p className="text-sm text-slate-700 mt-1">Crop: {area.crop}</p>
            <div className="mt-4 bg-white/80 rounded-xl border border-white/70 p-3">
              <p className="text-xs font-semibold text-slate-700">Sensor Snapshot (2D)</p>
              <p className="text-[11px] text-slate-600">Soil temp, moisture, humidity, and irrigation status are mapped for this area.</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-700">View this component in interactive 3D</p>
          <button onClick={onToggle3D} className="bg-primary/90 text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-primary transition">
            Toggle to 3D View
          </button>
        </div>
      </div>
    </div>
  );
}

function ZoneOneAnimatedSelector({ zone, selectedComponentId, onComponentClick, telemetry, onToggle3D }) {
  if (!zone) return null;
  const greenhouse = zone.components.find((component) => component.type === 'greenhouse');
  const openBed = zone.components.find((component) => component.type === 'openBed');
  const selectedComponent = zone.components.find((component) => component.id === selectedComponentId) ?? null;
  const showOnlyGreenhouse = selectedComponent?.type === 'greenhouse';
  const showOnlyOpenBed = selectedComponent?.type === 'openBed';
  const showGreenhouse = !selectedComponent || showOnlyGreenhouse;
  const showOpenBed = !selectedComponent || showOnlyOpenBed;

  return (
    <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#dcebd8] via-[#d2e3cf] to-[#c8dbc4] p-4 md:p-6">
      <div className="w-full h-full rounded-3xl border border-white/60 bg-[#dfe9da] shadow-inner overflow-hidden relative">
        <div className="absolute left-4 top-4 z-10">
          <p className="text-[11px] uppercase tracking-widest font-bold text-slate-600">{zone.name} - Animated Map</p>
          <p className="text-sm font-bold text-slate-800">Greenhouse and Open Bed</p>
        </div>
        {selectedComponent && (
          <div className="absolute left-1/2 -translate-x-1/2 top-5 z-10 bg-white/90 border border-white/80 shadow-md rounded-xl px-4 py-2">
            <p className="text-xs font-bold text-slate-800">
              {selectedComponent.name} - {selectedComponent.type === 'greenhouse' ? 'Greenhouse' : 'Open Bed'}
            </p>
          </div>
        )}

        <svg className="w-full h-full" viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="selectorGround" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d9e7d2" />
              <stop offset="100%" stopColor="#c2d8b8" />
            </linearGradient>
            <filter id="selectorShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="6" floodOpacity="0.18" />
            </filter>
          </defs>

          <rect x="0" y="0" width="1200" height="620" fill="url(#selectorGround)" />
          <path d="M0 470 C220 430, 420 520, 640 470 C840 425, 1020 500, 1200 455 L1200 620 L0 620 Z" fill="#b2cba5" />

          {greenhouse && showGreenhouse && (
            <g
              onClick={() => onComponentClick(greenhouse)}
              className="cursor-pointer"
              style={{ transition: 'transform 220ms ease' }}
              transform={showOnlyGreenhouse ? 'translate(350 170) scale(1.25)' : 'translate(170 160)'}
            >
              <rect
                x="-20"
                y="-20"
                width="420"
                height="250"
                rx="26"
                fill={selectedComponentId === greenhouse.id ? 'rgba(16,185,129,0.22)' : 'rgba(255,255,255,0.4)'}
                stroke={selectedComponentId === greenhouse.id ? '#059669' : '#86efac'}
                strokeWidth={selectedComponentId === greenhouse.id ? '5' : '3'}
                filter="url(#selectorShadow)"
              />
              <rect x="18" y="20" width="340" height="138" rx="14" fill="rgba(167,243,208,0.4)" stroke="#34d399" strokeWidth="4" />
              <line x1="38" y1="56" x2="338" y2="56" stroke="#6ee7b7" strokeWidth="4">
                <animate attributeName="opacity" values="0.35;1;0.35" dur="2.2s" repeatCount="indefinite" />
              </line>
              <line x1="38" y1="90" x2="338" y2="90" stroke="#6ee7b7" strokeWidth="4">
                <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite" />
              </line>
              <line x1="38" y1="124" x2="338" y2="124" stroke="#6ee7b7" strokeWidth="4">
                <animate attributeName="opacity" values="0.35;1;0.35" dur="2.2s" repeatCount="indefinite" />
              </line>
              <circle cx="52" cy="196" r="10" fill="#34d399">
                <animate attributeName="r" values="8;11;8" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="326" cy="196" r="10" fill="#6ee7b7">
                <animate attributeName="r" values="11;8;11" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <text x="16" y="220" fill="#047857" fontSize="16" fontWeight="800">AREA 1</text>
              <text x="16" y="244" fill="#0f172a" fontSize="38" fontWeight="800">Greenhouse</text>
            </g>
          )}

          {openBed && showOpenBed && (
            <g
              onClick={() => onComponentClick(openBed)}
              className="cursor-pointer"
              style={{ transition: 'transform 220ms ease' }}
              transform={showOnlyOpenBed ? 'translate(390 185) scale(1.25)' : 'translate(710 180)'}
            >
              <rect
                x="-20"
                y="-20"
                width="360"
                height="230"
                rx="26"
                fill={selectedComponentId === openBed.id ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.4)'}
                stroke={selectedComponentId === openBed.id ? '#d97706' : '#fcd34d'}
                strokeWidth={selectedComponentId === openBed.id ? '5' : '3'}
                filter="url(#selectorShadow)"
              />
              {[0, 1, 2, 3].map((i) => (
                <rect key={`bed-row-${i}`} x="18" y={24 + i * 38} width="284" height="22" rx="11" fill="#f59e0b" opacity="0.35" />
              ))}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={`bed-plant-${i}`} cx={36 + i * 42} cy={56 + (i % 2) * 18} r="7" fill="#86efac">
                  <animate attributeName="cy" values={`${56 + (i % 2) * 18};${50 + (i % 2) * 18};${56 + (i % 2) * 18}`} dur={`${1.4 + i * 0.1}s`} repeatCount="indefinite" />
                </circle>
              ))}
              <text x="16" y="194" fill="#b45309" fontSize="16" fontWeight="800">AREA 2</text>
              <text x="16" y="218" fill="#0f172a" fontSize="38" fontWeight="800">Open Bed</text>
            </g>
          )}
        </svg>
        {selectedComponent && telemetry && (
          <div className="absolute right-4 bottom-4 z-10 bg-white/90 backdrop-blur-md border border-white/70 shadow-md rounded-2xl px-4 py-3 min-w-[190px]">
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-600 mb-2">
              2D Sensor Legend - {selectedComponent.name}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-800 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
              Soil Temp: {telemetry.soilTemp}°C
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-800 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
              Soil Moisture: {telemetry.moisture}%
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-800 mb-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]" />
              Humidity: {telemetry.humidity}%
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9]" />
              Water: {telemetry.water}L
            </div>
            <button
              onClick={onToggle3D}
              className="mt-3 w-full bg-emerald-600 text-white rounded-lg px-3 py-2 text-xs font-semibold hover:bg-emerald-700 transition"
            >
              Toggle to 3D
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ZoomTracker({ onZoomChange }) {
  useMapEvents({
    zoomend: (event) => {
      onZoomChange(event.target.getZoom());
    },
  });
  return null;
}

function FarmZoneMap2D({ activeZoneId, selectedComponentId, onZoneClick, onComponentClick }) {
  const [mapZoom, setMapZoom] = useState(17);
  const zoneLabelScale = mapZoom <= 13 ? 1.8 : mapZoom <= 14 ? 1.6 : mapZoom <= 15 ? 1.35 : mapZoom <= 16 ? 1.15 : 1;

  return (
    <MapContainer center={FARM_CENTER} zoom={17} className="absolute inset-0 w-full h-full z-0">
      <ZoomTracker onZoomChange={setMapZoom} />
      <TileLayer
        url="https://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}"
        subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
        maxZoom={21}
      />
      {ZONES.map((zone) => {
        const isActive = zone.id === activeZoneId;
        return (
          <Circle
            key={zone.id}
            center={zone.center}
            radius={zone.radius}
            pathOptions={{
              color: zone.color,
              fillColor: zone.color,
              fillOpacity: isActive ? 0.25 : 0.14,
              weight: isActive ? 6 : 4,
              dashArray: undefined,
            }}
            eventHandlers={{ click: () => onZoneClick(zone.id) }}
          >
            <Tooltip permanent direction={zone.labelDirection || 'center'} offset={zone.labelOffset || [0, 0]} opacity={1}>
              <span
                className="font-bold text-slate-800 bg-white/90 border border-white rounded-md shadow-sm"
                style={{
                  fontSize: `${Math.round(11 * zoneLabelScale)}px`,
                  padding: `${Math.max(2, Math.round(2 * zoneLabelScale))}px ${Math.max(5, Math.round(6 * zoneLabelScale))}px`,
                }}
              >
                {zone.name}
              </span>
            </Tooltip>
          </Circle>
        );
      })}
      {ZONES.filter((zone) => zone.id === activeZoneId).map((zone) =>
        zone.components.map((component) => {
          const selected = component.id === selectedComponentId;
          return (
            <CircleMarker
              key={component.id}
              center={component.center}
              radius={selected ? 9 : 7}
              pathOptions={{
                color: component.type === 'greenhouse' ? '#059669' : '#d97706',
                fillColor: selected ? '#0ea5e9' : '#ffffff',
                fillOpacity: 1,
                weight: 2,
              }}
              eventHandlers={{ click: () => onComponentClick(component) }}
            >
              <Tooltip direction="top" offset={[0, -6]} opacity={1}>
                {component.name}
              </Tooltip>
            </CircleMarker>
          );
        }),
      )}
    </MapContainer>
  );
}

// --- Main Map Component ---
export default function Map() {
  const [is3D, setIs3D] = useState(false);
  const [activeArea, setActiveArea] = useState(1);
  const [activeZoneId, setActiveZoneId] = useState(null);
  const [activeComponentId, setActiveComponentId] = useState(null);
  const [showInterior, setShowInterior] = useState(false);
  const containerRef = useRef(null);

  // Calendar State
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getDate()} ${now.toLocaleString('default', { month: 'short' })}`;
  });
  const [showRotateHint, setShowRotateHint] = useState(true);
  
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

  const handleZoneClick = (zoneId) => {
    setActiveZoneId(zoneId);
    setActiveComponentId(null);
    setIs3D(false);
  };

  const handleZoneComponentClick = (component) => {
    setActiveComponentId(component.id);
    setActiveZoneId((prev) => prev ?? ZONES.find((zone) => zone.components.some((item) => item.id === component.id))?.id ?? null);
    setActiveArea(component.type === 'greenhouse' ? 1 : 2);
    setShowInterior(component.type === 'greenhouse');
    setIs3D((prev) => prev);
  };

  const handleToggle3DForSelectedArea = () => {
    if (!activeComponentId) return;
    setIs3D((prev) => !prev);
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

  React.useEffect(() => {
    if (!is3D) return;
    const timer = setTimeout(() => setShowRotateHint(false), 3500);
    return () => clearTimeout(timer);
  }, [is3D, activeArea]);

  // Generate some recent dates
  const today = new Date();
  const pastDates = Array.from({length: 10}).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (9 - i));
    const isToday = i === 9;
    return {
      label: `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`,
      year: d.getFullYear(),
      isToday
    };
  });

  const selectedIndex = useMemo(() => {
    const idx = pastDates.findIndex((d) => d.label === selectedDate);
    return idx === -1 ? pastDates.length - 1 : idx;
  }, [pastDates, selectedDate]);

  const telemetry = useMemo(() => {
    const areaOffset = activeArea === 1 ? 0 : -2;
    const trend = selectedIndex - (pastDates.length - 1);
    return {
      soilTemp: 24 + areaOffset + Math.round(trend * 0.3),
      moisture: 65 + areaOffset + Math.round(trend * 0.4),
      humidity: 82 + areaOffset + Math.round(trend * 0.2),
      water: 128 + areaOffset * 9 + Math.round(trend * 2),
    };
  }, [activeArea, pastDates.length, selectedIndex]);

  const weather = useMemo(() => {
    if (telemetry.humidity > 84) return { icon: 'cloud', label: 'Cloudy' };
    if (telemetry.moisture > 67) return { icon: 'partly_cloudy_day', label: 'Mild Sun' };
    return { icon: 'wb_sunny', label: 'Sunny' };
  }, [telemetry.humidity, telemetry.moisture]);
  const irrigationOn = activeArea === 1;
  const activeZone = useMemo(() => ZONES.find((zone) => zone.id === activeZoneId) ?? null, [activeZoneId]);
  const activeAreaComponent = useMemo(
    () => activeZone?.components.find((component) => component.id === activeComponentId) ?? null,
    [activeZone, activeComponentId],
  );
  const activeZoneAreas = activeZone?.components ?? [];
  const hasAreaSelected = Boolean(activeAreaComponent);

  return (
    <main className="flex flex-col lg:flex-row w-full h-full pt-16 lg:pl-20">
      
      {/* Left Sidebar: Area/Sector Cards */}
      <section className="w-full lg:w-96 flex flex-col border-r border-outline-variant/15 bg-surface-container-low overflow-y-auto z-10 sticky top-16" style={{ height: 'calc(100vh - 64px)' }}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">
              {activeZone ? `${activeZone.name} Areas` : 'Zones'}
            </h2>
          </div>

          <div className="space-y-4">
            {!activeZone ? (
              ZONES.map((zone) => (
                <div
                  key={zone.id}
                  onClick={() => handleZoneClick(zone.id)}
                  className="bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-on-surface">{zone.name}</h3>
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: zone.color }}>Farm Zone</p>
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700">
                      {zone.components.length} Areas
                    </span>
                  </div>
                  <div className="text-sm text-on-surface-variant">{zone.location}</div>
                  <div className="mt-3 text-xs text-slate-600">Tap to open zone details and area list</div>
                </div>
              ))
            ) : (
              <>
                <button
                  onClick={() => {
                    setActiveZoneId(null);
                    setActiveComponentId(null);
                    setIs3D(false);
                  }}
                  className="w-full text-left bg-white/90 border border-white/70 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white transition"
                >
                  ← Back to zones
                </button>
                {activeZoneAreas.map((area) => {
                  const areaIs3DMatch =
                    activeComponentId === area.id &&
                    ((area.type === 'greenhouse' && activeArea === 1) || (area.type === 'openBed' && activeArea === 2));
                  return (
                    <div
                      key={area.id}
                      onClick={() => handleZoneComponentClick(area)}
                      className={`bg-surface-container-lowest p-5 rounded-[20px] shadow-sm transition-all cursor-pointer ${
                        areaIs3DMatch && is3D
                          ? 'ring-2 ring-primary/40 shadow-md'
                          : 'border border-transparent hover:ring-2 hover:ring-primary/20 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-on-surface">{area.name}</h3>
                          <p className={`text-xs font-bold uppercase tracking-widest ${area.type === 'greenhouse' ? 'text-[#24A159]' : 'text-amber-600'}`}>
                            {area.type === 'greenhouse' ? 'Greenhouse' : 'Open Bed'}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Crop</span>
                          <span className="text-xl font-semibold">{area.crop}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Land Area</span>
                          <span className="text-xl font-semibold">{area.type === 'greenhouse' ? '100' : '200'} <span className="text-sm font-normal text-on-surface-variant">m²</span></span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Device Status</span>
                          <span className="text-sm font-semibold text-[#24A159] mt-1 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#24A159]"></span> Connected
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Irrigation Status</span>
                          <span className={`text-sm font-semibold mt-1 flex items-center gap-1 ${area.type === 'greenhouse' ? 'text-[#0ea5e9]' : 'text-amber-500'}`}>
                            <span className="material-symbols-outlined text-xs">{area.type === 'greenhouse' ? 'water_drop' : 'schedule'}</span>
                            {area.type === 'greenhouse' ? 'Active' : 'Scheduled'}
                          </span>
                        </div>
                      </div>
                      {area.type === 'greenhouse' && areaIs3DMatch && is3D && (
                        <div className="mt-4 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 shrink-0 rounded-lg bg-gradient-to-br from-emerald-300 to-emerald-500 shadow-inner border border-emerald-200" />
                            <div className="flex-1">
                              <p className="text-[11px] uppercase tracking-widest font-bold text-emerald-800">Inside the Greenhouse</p>
                              <p className="mt-1 text-xs font-semibold text-emerald-700">→ Interior active</p>
                            </div>
                          </div>
                          <div className="flex-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowInterior((prev) => !prev);
                              }}
                              className="mt-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
                            >
                              {showInterior ? 'Switch to Exterior' : 'Switch to Interior'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

          </div>
        </div>
      </section>

      {/* Main View Area */}
      <section
        className={`flex-1 flex flex-col bg-surface-container-highest ${hasAreaSelected ? 'overflow-y-auto' : 'overflow-hidden'}`}
        style={{ height: 'calc(100vh - 64px)' }}
      >
        
        {/* Top: Map Canvas Area */}
        <div
          ref={containerRef}
          className={`relative bg-gradient-to-b from-[#dfe8dd] via-[#d6dfd2] to-[#cfd8c8] flex flex-col ${
            hasAreaSelected ? 'min-h-[400px] lg:min-h-[50vh] flex-shrink-0' : 'flex-1 h-[calc(100vh-64px)]'
          }`}
        >
          
          <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
            <button onClick={toggleFullscreen} className="bg-white/90 backdrop-blur-md border border-white/70 shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface transition">
              <span className="material-symbols-outlined shrink-0 text-xl">fullscreen</span>
            </button>
            {is3D && (
              <button
                onClick={() => setIs3D(false)}
                className="bg-white/90 backdrop-blur-md border border-white/70 shadow-md rounded-xl px-3 py-2 text-xs font-semibold text-on-surface hover:bg-white transition"
              >
                Switch to 2D
              </button>
            )}
            {is3D && (
              <>
                {/* Refresh is just toggling off and on to remount canvas for simplicity */}
                <button onClick={() => { setIs3D(false); setTimeout(() => setIs3D(true), 10); }} className="bg-white/90 backdrop-blur-md border border-white/70 shadow-md w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white text-on-surface transition">
                  <span className="material-symbols-outlined shrink-0 text-xl">refresh</span>
                </button>
              </>
            )}
          </div>

          {is3D && (
            <div className="absolute right-4 bottom-4 z-10 bg-white/80 backdrop-blur-md border border-white/60 shadow-md rounded-2xl px-4 py-3">
              <p className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant mb-2">
                {activeArea === 1 ? 'Greenhouse Legend' : 'Open Field Legend'}
              </p>
              <div className="flex items-center gap-2 text-xs text-on-surface mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                Soil Temp: {telemetry.soilTemp}°C
              </div>
              <div className="flex items-center gap-2 text-xs text-on-surface mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                Soil Moisture: {telemetry.moisture}%
              </div>
              <div className="flex items-center gap-2 text-xs text-on-surface mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]" />
                Humidity: {telemetry.humidity}%
              </div>
              <div className="flex items-center gap-2 text-xs text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9]" />
                Water: {telemetry.water}L
              </div>
            </div>
          )}
          {is3D && activeArea === 1 && showInterior && (
            <div className="absolute left-4 top-4 z-10 w-64 rounded-2xl bg-white/95 border border-white/80 shadow-xl overflow-hidden">
              <div className="px-3 py-2 bg-emerald-50/90 border-b border-emerald-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-800">Interior View</span>
                <span className="text-[10px] font-semibold text-slate-600">Exterior Preview</span>
              </div>
              <div className="h-40 bg-[#d7e7d4]">
                <Canvas camera={{ position: [7.5, 5.5, 7.5], fov: 36, near: 0.1, far: 500 }} shadows>
                  <Suspense fallback={<GreenhouseFallback />}>
                    <GreenhouseScene irrigationOn={irrigationOn} showInterior={false} />
                  </Suspense>
                </Canvas>
              </div>
            </div>
          )}

          {/* Render Area */}
          <div className={`flex-1 w-full relative ${hasAreaSelected ? '' : 'h-full min-h-0'}`}>
            {!is3D ? (
              <>
                {activeZone?.id === 'zone-1' ? (
                  <ZoneOneAnimatedSelector
                    zone={activeZone}
                    selectedComponentId={activeComponentId}
                    onComponentClick={handleZoneComponentClick}
                    telemetry={telemetry}
                    onToggle3D={handleToggle3DForSelectedArea}
                  />
                ) : (
                  <>
                    <FarmZoneMap2D
                      activeZoneId={activeZoneId}
                      selectedComponentId={activeComponentId}
                      onZoneClick={handleZoneClick}
                      onComponentClick={handleZoneComponentClick}
                    />
                    <ZoneComponentDeck
                      zone={activeZone}
                      selectedComponentId={activeComponentId}
                      onComponentClick={handleZoneComponentClick}
                    />
                  </>
                )}
                {activeZone?.id !== 'zone-1' && (
                  <AreaImageCard
                    zone={activeZone}
                    area={activeAreaComponent}
                    onToggle3D={handleToggle3DForSelectedArea}
                  />
                )}
              </>
            ) : (
              // 3D Three.js View
              <Canvas
                key={`map-canvas-v2-${activeArea}`}
                camera={{ position: [10, 10, 10], zoom: 50, near: 1, far: 1000 }}
                shadows
                onPointerDown={() => setShowRotateHint(false)}
                style={{ width: '100%', height: '100%' }}
              >
                <OrthographicCamera makeDefault position={[10, 10, 10]} zoom={50} />
                <CameraIntro activeArea={activeArea} />
                <OrbitControls
                  makeDefault
                  maxPolarAngle={Math.PI / 2 - 0.05}
                  enableDamping
                  dampingFactor={0.08}
                  autoRotate={false}
                />
                <Suspense fallback={<GreenhouseFallback />}>
                  {activeArea === 1 ? <GreenhouseScene irrigationOn={irrigationOn} showInterior={showInterior} /> : <OpenBedScene irrigationOn={irrigationOn} />}
                </Suspense>
              </Canvas>
            )}
            <RotateHint show={is3D && showRotateHint} />
          </div>
        </div>

        {hasAreaSelected && (
          <>
            {/* ===== Calendar Bar ===== */}
            <div className="bg-white border-t border-b border-zinc-200 px-4 py-3 flex items-center gap-3 shrink-0 overflow-x-auto relative z-20">
              <label className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors shrink-0 cursor-pointer flex items-center justify-center">
                <span className="material-symbols-outlined text-on-surface-variant text-lg">calendar_today</span>
                {/* Hidden native date picker */}
                <input type="date" className="absolute opacity-0 w-0 h-0" onChange={(e) => {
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
          </>
        )}

      </section>
    </main>
  );
}
