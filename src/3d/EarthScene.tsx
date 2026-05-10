/**
 * 3D地球场景 - 重构后使用Action层
 */

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLonToVector3 } from '@/utils/geo';
import { useGameStore } from '@/store/gameStore';
import countriesData from '@/data/countries.json';

function CountryMarker({
  id, lat, lon, name, color, isUnlocked, collectedCount, totalCount
}: {
  id: string; lat: number; lon: number; name: string; color: string;
  isUnlocked: boolean; collectedCount: number; totalCount: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = latLonToVector3(lat, lon, 2);
  
  useFrame((state) => {
    if (meshRef.current && isUnlocked) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.setScalar(scale);
    }
  });
  
  const markerColor = useMemo(() => {
    if (!isUnlocked) return '#666666';
    if (collectedCount === totalCount && totalCount > 0) return '#FFD700';
    return color;
  }, [isUnlocked, collectedCount, totalCount, color]);
  
  const markerSize = useMemo(() => {
    if (!isUnlocked) return 0.03;
    if (collectedCount === totalCount && totalCount > 0) return 0.05;
    return 0.04;
  }, [isUnlocked, collectedCount, totalCount]);
  
  const handleClick = (e: any) => {
    e.stopPropagation();
    if (isUnlocked) {
      useGameStore.setState({ focusedCountryId: id });
    }
  };
  
  return (
    <mesh ref={meshRef} position={[x, y, z]} onClick={handleClick}>
      <sphereGeometry args={[markerSize, 16, 16]} />
      <meshStandardMaterial
        color={markerColor}
        emissive={markerColor}
        emissiveIntensity={isUnlocked ? 0.5 : 0.1}
        transparent
        opacity={isUnlocked ? 1 : 0.4}
      />
      {isUnlocked && (
        <Html distanceFactor={8}>
          <div className="pointer-events-none select-none px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
            style={{ backgroundColor: 'rgba(26, 26, 46, 0.8)', color: markerColor }}>
            {name}
          </div>
        </Html>
      )}
    </mesh>
  );
}

function OrbitLines() {
  const lines = useMemo(() => {
    const result = [];
    result.push({
      points: Array.from({ length: 65 }, (_, i) => {
        const angle = (i * 6) * (Math.PI / 180);
        return new THREE.Vector3(Math.cos(angle) * 2.01, 0, Math.sin(angle) * 2.01);
      }),
      color: '#333355',
    });
    result.push({
      points: Array.from({ length: 65 }, (_, i) => {
        const angle = (i * 6) * (Math.PI / 180);
        const r = Math.cos(23.5 * (Math.PI / 180)) * 2.01;
        return new THREE.Vector3(Math.cos(angle) * r, Math.sin(23.5 * (Math.PI / 180)) * 2.01, Math.sin(angle) * r);
      }),
      color: '#333355',
    });
    return result;
  }, []);
  
  return (
    <>
      {lines.map((line, i) => (
        <Line key={i} points={line.points} color={line.color} lineWidth={0.5} transparent opacity={0.3} />
      ))}
    </>
  );
}

function StarField() {
  const stars = useMemo(() => {
    const result = [];
    for (let i = 0; i < 1000; i++) {
      const radius = 50 + Math.random() * 50;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      result.push(new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      ));
    }
    return result;
  }, []);
  
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={stars.length}
          array={new Float32Array(stars.flatMap(v => [v.x, v.y, v.z]))} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.1} color="#ffffff" transparent opacity={0.6} />
    </points>
  );
}

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const earthTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(0, 0, 512, 256);
    gradient.addColorStop(0, '#1a5b9c');
    gradient.addColorStop(0.5, '#2d7dab');
    gradient.addColorStop(1, '#1a5b9c');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#3d8b5a';
    ctx.beginPath();
    ctx.ellipse(200, 100, 60, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a7c4e';
    ctx.beginPath();
    ctx.ellipse(380, 120, 80, 50, 0.3, 0, false, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(canvas);
  }, []);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });
  
  return (
    <Sphere ref={meshRef} args={[2, 64, 64]}>
      <meshStandardMaterial map={earthTexture} roughness={0.8} metalness={0.1} />
    </Sphere>
  );
}

function Atmosphere() {
  return (
    <Sphere args={[2.1, 64, 64]}>
      <meshBasicMaterial color="#4B9CD3" transparent opacity={0.1} side={THREE.BackSide} />
    </Sphere>
  );
}

function CountryMarkers() {
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  const collectedCountries = useGameStore((s) => s.collectedCountries);
  
  const getCountryProgress = (characterIds: string[], landmarkIds: string[]) => {
    const charsCollected = characterIds.filter(id => collectedCharacters.includes(id)).length;
    const landmarksCollected = landmarkIds.filter(id => collectedLandmarks.includes(id)).length;
    return charsCollected + landmarksCollected;
  };
  
  return (
    <>
      {(countriesData as any[]).map((country) => {
        const isUnlocked = collectedCountries.includes(country.id);
        const totalCount = (country.characterIds?.length || 0) + (country.landmarkIds?.length || 0);
        const collectedCount = getCountryProgress(country.characterIds || [], country.landmarkIds || []);
        
        return (
          <CountryMarker
            key={country.id}
            id={country.id}
            lat={country.center[0]}
            lon={country.center[1]}
            name={country.name}
            color={country.color}
            isUnlocked={isUnlocked}
            collectedCount={collectedCount}
            totalCount={totalCount}
          />
        );
      })}
    </>
  );
}

export function EarthScene() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }} className="canvas-container">
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 3, 5]} intensity={1} />
      <pointLight position={[-5, -3, -5]} intensity={0.3} color="#4B9CD3" />
      <StarField />
      <Earth />
      <Atmosphere />
      <OrbitLines />
      <CountryMarkers />
      <OrbitControls enableZoom={true} enablePan={false} minDistance={3} maxDistance={10} rotateSpeed={0.5} zoomSpeed={0.5} />
    </Canvas>
  );
}

export default EarthScene;
