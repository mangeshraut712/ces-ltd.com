'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Html, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Rotating turbine component
function RotatingTurbine({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);

  // This would be used in a proper React Three Fiber setup
  // useFrame((state, delta) => {
  //   if (meshRef.current) {
  //     meshRef.current.rotation.y += delta * 0.5;
  //   }
  // });

  return (
    <group ref={meshRef} position={position}>
      {/* Turbine tower */}
      <Box position={[0, -1, 0]} args={[0.2, 2, 0.2]} material-color="#C0C0C0" />
      {/* Blades */}
      <Box position={[0, 0, 0]} args={[0.05, 1.5, 0.3]} material-color="#FFFFFF" />
      <Box position={[0, 0, 0]} args={[0.05, 1.5, 0.3]} rotation={[0, Math.PI / 3, 0]} material-color="#FFFFFF" />
      <Box position={[0, 0, 0]} args={[0.05, 1.5, 0.3]} rotation={[0, -Math.PI / 3, 0]} material-color="#FFFFFF" />
    </group>
  );
}

// Interactive building component
function InteractiveBuilding({ position, onClick }: { position: [number, number, number]; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Building base */}
      <Box position={[0, -0.5, 0]} args={[2, 1, 2]} material-color="#696969" />
      {/* Building structure */}
      <Box position={[0, 1, 0]} args={[1.5, 2, 1.5]} material-color={hovered ? "#87CEEB" : "#D3D3D3"} />
      {/* Windows */}
      <Box position={[-0.4, 1.2, 0.76]} args={[0.3, 0.3, 0.05]} material-color="#4169E1" />
      <Box position={[0.4, 1.2, 0.76]} args={[0.3, 0.3, 0.05]} material-color="#4169E1" />
      <Box position={[-0.4, 0.6, 0.76]} args={[0.3, 0.3, 0.05]} material-color="#4169E1" />
      <Box position={[0.4, 0.6, 0.76]} args={[0.3, 0.3, 0.05]} material-color="#4169E1" />
      {/* Solar panels on roof */}
      <Box position={[0, 2.2, 0]} args={[1.2, 0.05, 0.8]} material-color="#FFD700" />

      {hovered && (
        <Html position={[0, 3, 0]}>
          <div className="bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
            Green Building - LEED Certified
          </div>
        </Html>
      )}
    </group>
  );
}

const sensors = [
  { label: 'Temperature: 24°C', color: '#00FF00', position: [2, 2, 3] },
  { label: 'Humidity: 65%', color: '#FFFF00', position: [-2, 2, 3] },
  { label: 'Energy: 285 kW', color: '#FF4500', position: [0, 2, -3] },
] as const;

function canRenderScene() {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function VRPreview() {
  const [sceneAvailable] = useState(canRenderScene);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [vrMode, setVrMode] = useState(false);

  return (
    <div className="w-full bg-gradient-to-b from-slate-900 via-blue-900 to-slate-800 rounded-lg overflow-hidden relative">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-white">
        <h4 className="font-semibold">CES Ltd. Smart Construction Site</h4>
        {sceneAvailable && <motion.button
          onClick={() => setVrMode(!vrMode)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {vrMode ? 'Exit VR' : 'CES VR Experience'}
        </motion.button>}
      </div>

      {!sceneAvailable ? (
        <p role="status" className="p-6 text-white">3D preview unavailable. The energy site includes a smart green building, solar panels, and wind turbines.</p>
      ) : <div className="relative h-[clamp(20rem,55vh,32rem)] overflow-hidden">
        <Canvas
          camera={{ position: [0, 2, 8], fov: vrMode ? 90 : 75 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              maxPolarAngle={vrMode ? Math.PI : Math.PI / 2}
              minDistance={vrMode ? 2 : 3}
              maxDistance={vrMode ? 15 : 20}
            />

            {/* Sky background */}
            <mesh>
              <sphereGeometry args={[50, 32, 32]} />
              <meshBasicMaterial color="#87CEEB" side={THREE.BackSide} />
            </mesh>

            {/* Ground */}
            <Box position={[0, -2.5, 0]} args={[50, 0.1, 50]} material-color="#228B22" />

            {/* Construction Site Complex */}
            <group position={[0, 0, 0]}>
              {/* Main building */}
              <InteractiveBuilding
                position={[0, 0, 0]}
                onClick={() => setSelectedModel('building')}
              />

              {/* Wind turbine */}
              <RotatingTurbine position={[4, 0, 2]} />

              {/* Solar array */}
              <group position={[-4, 0, 2]}>
                {Array.from({ length: 6 }, (_, i) => (
                  <Box
                    key={i}
                    position={[(i % 3 - 1) * 1.5, 1.5, Math.floor(i / 3) * 1.5]}
                    args={[1.2, 0.05, 0.8]}
                    material-color="#FFD700"
                  />
                ))}
              </group>

              {sensors.map(sensor => (
                <Sphere key={sensor.label} position={sensor.position} args={[0.1]} material-color={sensor.color} />
              ))}

              {/* Construction vehicles (simplified) */}
              <Box position={[6, -1, -2]} args={[2, 1, 4]} material-color="#8B4513" />
              <Box position={[-6, -1, -2]} args={[1.5, 0.8, 3]} material-color="#FF6347" />

              {/* Safety barriers */}
              <Box position={[0, -1.5, 5]} args={[10, 0.5, 0.2]} material-color="#FF0000" />
              <Box position={[0, -1.5, -5]} args={[10, 0.5, 0.2]} material-color="#FF0000" />
            </group>

            {/* Environmental elements */}
            <group position={[8, 0, -5]}>
              {/* Trees */}
              <Cylinder position={[0, 0, 0]} args={[0.2, 0.2, 2]} material-color="#8B4513" />
              <Sphere position={[0, 1.5, 0]} args={[0.8]} material-color="#228B22" />

              <Cylinder position={[2, 0, 1]} args={[0.15, 0.15, 1.5]} material-color="#8B4513" />
              <Sphere position={[2, 1, 1]} args={[0.6]} material-color="#32CD32" />
            </group>
          </Suspense>
        </Canvas>
      </div>}

      <div className="space-y-3 p-4 text-white">
        <ul aria-label="Sample sensor readings" className="flex flex-wrap gap-3 text-sm">
          {sensors.map(sensor => (
            <li key={sensor.label} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: sensor.color }} />
              {sensor.label}
            </li>
          ))}
        </ul>
        {sceneAvailable && <p className="text-xs">Drag to rotate, scroll to zoom or select the building for details.</p>}
        <button
          type="button"
          aria-expanded={Boolean(selectedModel)}
          onClick={() => setSelectedModel(selectedModel ? null : 'building')}
          className="rounded-lg border border-blue-200 px-3 py-2 text-sm"
        >
          {selectedModel ? 'Hide building details' : 'Show building details'}
        </button>

        {selectedModel && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-black/80 backdrop-blur-sm rounded-lg p-4 max-w-xs"
          >
            <h4 className="font-semibold mb-2">
              {selectedModel === 'building' ? 'Smart Green Building' : 'Selected Element'}
            </h4>
            <p className="text-xs opacity-80 mb-2">
              {selectedModel === 'building'
                ? 'LEED Platinum certified building with integrated IoT sensors, solar panels, and smart energy management.'
                : 'Advanced construction technology with real-time monitoring.'
              }
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded">Energy Efficient</span>
              <span className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded">IoT Enabled</span>
            </div>
          </motion.div>
        )}
      </div>

    </div>
  );
}
