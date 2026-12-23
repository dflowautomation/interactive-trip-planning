'use client';

import React, { useRef, useMemo, useEffect, useState, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Line, useTexture } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useTripContext } from '@/context/TripContext';
import { latLngToVector3, generateArcPoints } from '@/lib/tripData';
import { TripLeg } from '@/types';
import {
  Layers, Compass, ZoomIn, ZoomOut, RotateCcw,
  MapPin, Globe as GlobeIcon, Check, Navigation,
  Building2, Eye
} from 'lucide-react';

const GLOBE_RADIUS = 2;

// Google Earth Photorealistic Globe surface with NASA Blue Marble satellite imagery
function EarthSurface({
  showAtmosphere
}: {
  showAtmosphere: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const earthMap = useTexture('/textures/earth-blue-marble.jpg');

  useEffect(() => {
    if (earthMap) {
      earthMap.colorSpace = THREE.SRGBColorSpace;
      earthMap.wrapS = THREE.RepeatWrapping;
      earthMap.wrapT = THREE.ClampToEdgeWrapping;
      earthMap.needsUpdate = true;
    }
  }, [earthMap]);

  // Atmospheric Fresnel limb glow (only glows at grazing angle edge)
  const atmosphereMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        uniform vec3 uColor;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float dotNV = max(0.0, dot(vNormal, viewDir));
          float rim = pow(1.0 - dotNV, 3.6);
          gl_FragColor = vec4(uColor, rim * 0.9);
        }
      `,
      uniforms: {
        uColor: { value: new THREE.Color('#38bdf8') },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      transparent: true,
      depthWrite: false,
    });
  }, []);

  return (
    <group>
      {/* Photorealistic Earth sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
        <meshStandardMaterial
          map={earthMap || undefined}
          roughness={0.65}
          metalness={0.05}
          color="#ffffff"
        />
      </mesh>

      {/* Atmospheric outer glow (Fresnel rim on grazing edge) */}
      {showAtmosphere && (
        <mesh scale={1.018}>
          <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
          <primitive object={atmosphereMaterial} attach="material" />
        </mesh>
      )}
    </group>
  );
}

// Country borders rendered as clean 3D line segments (like Google Earth)
function CountryBorders({ visible }: { visible: boolean }) {
  const [linesGeometry, setLinesGeometry] = useState<THREE.BufferGeometry | null>(null);

  useEffect(() => {
    if (!visible) return;
    fetch('/textures/borders.json')
      .then((res) => res.json())
      .then((segments: [number, number, number, number][]) => {
        const positions: number[] = [];
        const r = GLOBE_RADIUS + 0.0035;

        for (let i = 0; i < segments.length; i++) {
          const [lng1, lat1, lng2, lat2] = segments[i];
          if (Math.abs(lng1 - lng2) > 180) continue;

          const p1 = latLngToVector3(lat1, lng1, r);
          const p2 = latLngToVector3(lat2, lng2, r);

          positions.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        setLinesGeometry(geom);
      })
      .catch((err) => console.error('Failed to load borders:', err));
  }, [visible]);

  if (!visible || !linesGeometry) return null;

  return (
    <lineSegments geometry={linesGeometry}>
      <lineBasicMaterial
        color="#7fb5e6"
        transparent
        opacity={0.42}
        depthWrite={false}
      />
    </lineSegments>
  );
}

// Country labels billboarded onto the globe (Google Earth typography)
function CountryLabels({ visible }: { visible: boolean }) {
  const [countries, setCountries] = useState<Array<{ name: string; lat: number; lng: number }>>([]);
  const { camera } = useThree();
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!visible) return;
    fetch('/textures/prominentCountries.json')
      .then((res) => res.json())
      .then((data) => setCountries(data))
      .catch((err) => console.error('Failed to load country labels:', err));
  }, [visible]);

  useFrame(() => {
    setTick((t) => (t + 1) % 10);
  });

  if (!visible || countries.length === 0) return null;

  const camPos = camera.position;
  const camDist = camPos.length();

  return (
    <group>
      {countries.map((c) => {
        const pos = latLngToVector3(c.lat, c.lng, GLOBE_RADIUS + 0.015);
        const dot = (pos[0] * camPos.x + pos[1] * camPos.y + pos[2] * camPos.z) / (GLOBE_RADIUS * camDist);
        if (dot < 0.35) return null;

        return (
          <group key={c.name} position={pos}>
            <Html
              center
              style={{
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              <span
                className="text-[9px] font-medium tracking-widest uppercase whitespace-nowrap opacity-60 select-none"
                style={{
                  color: 'rgba(235, 245, 255, 0.9)',
                  textShadow: '0 1px 3px rgba(0, 0, 0, 0.95), 0 0 6px rgba(0, 0, 0, 0.9)',
                  fontSize: '9px',
                }}
              >
                {c.name}
              </span>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

// Destination pin marker: dynamically resizes proportionally to camera distance
// so it remains crisp and delicate at any zoom level, instead of growing huge when zoomed in!
function DestinationMarker({
  lat, lng, label, isActive, legNumber, onClick
}: {
  lat: number; lng: number; label: string; isActive: boolean;
  legNumber: number; onClick: () => void;
}) {
  const position = useMemo(
    () => latLngToVector3(lat, lng, GLOBE_RADIUS + 0.02),
    [lat, lng]
  );
  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const targetVec = useRef(new THREE.Vector3(1, 1, 1));
  const { camera } = useThree();

  // Dynamic scale calculation based on distance to camera
  useFrame((_, delta) => {
    const distToCam = camera.position.distanceTo(posVec);
    // At orbit distance (~3.2 units away), distanceScale is ~1.0
    // When zoomed in to city level (~0.2 units away), distanceScale scales down to ~0.15
    const distanceFactor = Math.min(1.2, Math.max(0.16, distToCam / 3.2));
    const baseScale = (isActive ? 1.6 : hovered ? 1.3 : 1.0) * distanceFactor;

    if (meshRef.current) {
      targetVec.current.set(baseScale, baseScale, baseScale);
      meshRef.current.scale.lerp(targetVec.current, delta * 8);
    }
    if (ringRef.current) {
      ringRef.current.scale.set(baseScale * 1.3, baseScale * 1.3, baseScale * 1.3);
    }
  });

  const camPos = camera.position;
  const camDist = camPos.length();
  const dot = (position[0] * camPos.x + position[1] * camPos.y + position[2] * camPos.z) / (GLOBE_RADIUS * camDist);
  const isFrontFacing = dot > 0.05;

  return (
    <group position={position}>
      {/* 3D Pin core marker */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.028, 24, 24]} />
        <meshStandardMaterial
          color={isActive ? '#10b981' : '#38bdf8'}
          emissive={isActive ? '#10b981' : '#0284c7'}
          emissiveIntensity={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Pulsing ring for active destination */}
      {isActive && (
        <mesh ref={ringRef}>
          <ringGeometry args={[0.038, 0.065, 32]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Sleek Tooltip card: only shown for active leg or on hover */}
      {isFrontFacing && (isActive || hovered) && (
        <Html
          position={[0, 0.06, 0]}
          center
          style={{
            pointerEvents: 'auto',
            cursor: 'pointer',
          }}
        >
          <div
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-2xl backdrop-blur-md transition-all select-none animate-fade-in ${
              isActive
                ? 'bg-emerald-950/95 border-emerald-400 text-white shadow-emerald-500/30'
                : 'bg-slate-900/95 border-sky-400 text-sky-100 shadow-sky-500/20'
            }`}
          >
            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
              isActive ? 'bg-emerald-500 text-black' : 'bg-sky-500 text-black'
            }`}>
              {legNumber}
            </span>
            <span className="text-xs font-semibold whitespace-nowrap">{label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

// Flight path arc between sequential destinations with pulse animation
function FlightPath({
  fromLat, fromLng, toLat, toLng, isActive, progress
}: {
  fromLat: number; fromLng: number;
  toLat: number; toLng: number;
  isActive: boolean;
  progress: number;
}) {
  const points = useMemo(
    () => generateArcPoints(
      { lat: fromLat, lng: fromLng },
      { lat: toLat, lng: toLng },
      GLOBE_RADIUS, 64, 0.28
    ),
    [fromLat, fromLng, toLat, toLng]
  );

  const visiblePoints = useMemo(() => {
    const count = Math.max(2, Math.ceil(points.length * Math.min(progress, 1)));
    return points.slice(0, count);
  }, [points, progress]);

  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const pulseT = useRef(0);

  useFrame((_, delta) => {
    if (isActive && pulseMeshRef.current && points.length > 2) {
      pulseT.current = (pulseT.current + delta * 0.6) % 1;
      const index = Math.floor(pulseT.current * (points.length - 1));
      const pt = points[index];
      if (pt) {
        pulseMeshRef.current.position.set(pt[0], pt[1], pt[2]);
      }
    }
  });

  if (visiblePoints.length < 2) return null;

  return (
    <group>
      {/* Background base path line */}
      <Line
        points={points}
        color="#38bdf8"
        lineWidth={1}
        transparent
        opacity={0.25}
      />
      {/* Completed/progressed route */}
      <Line
        points={visiblePoints}
        color={isActive ? '#10b981' : '#38bdf8'}
        lineWidth={isActive ? 2.5 : 1.5}
        transparent
        opacity={isActive ? 0.95 : 0.65}
      />
      {/* Moving vehicle / pulse marker */}
      {isActive && (
        <mesh ref={pulseMeshRef}>
          <sphereGeometry args={[0.022, 16, 16]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
      )}
    </group>
  );
}

// Camera flight controller that smoothly glides to active target (in either Orbit or City level)
function CameraFlightController({
  targetLat,
  targetLng,
  targetAltitude,
  triggerFlight,
  onFlightComplete,
}: {
  targetLat: number;
  targetLng: number;
  targetAltitude: number;
  triggerFlight: number;
  onFlightComplete?: () => void;
}) {
  const { camera } = useThree();
  const flyingRef = useRef(false);
  const startPosRef = useRef(new THREE.Vector3());
  const destPosRef = useRef(new THREE.Vector3());
  const flightProgressRef = useRef(0);
  const startDirRef = useRef(new THREE.Vector3());
  const destDirRef = useRef(new THREE.Vector3());
  const startDistRef = useRef(5);
  const destDistRef = useRef(4.6);
  const angularDistRef = useRef(0);

  useEffect(() => {
    if (triggerFlight === 0) return;
    const dest = latLngToVector3(targetLat, targetLng, GLOBE_RADIUS + targetAltitude);
    destPosRef.current.set(dest[0], dest[1], dest[2]);
    startPosRef.current.copy(camera.position);

    startDistRef.current = camera.position.length();
    destDistRef.current = destPosRef.current.length();

    startDirRef.current.copy(camera.position).normalize();
    destDirRef.current.copy(destPosRef.current).normalize();
    angularDistRef.current = Math.max(0.01, startDirRef.current.angleTo(destDirRef.current));

    flightProgressRef.current = 0;
    flyingRef.current = true;
  }, [triggerFlight, targetLat, targetLng, targetAltitude, camera]);

  useFrame((_, delta) => {
    if (!flyingRef.current) return;
    // Adapt flight speed to angular distance for consistent cinema pacing
    const flightSpeed = Math.max(0.7, Math.min(1.3, 1.4 / (1 + angularDistRef.current * 0.35)));
    flightProgressRef.current += delta * flightSpeed;
    const t = Math.min(1, flightProgressRef.current);
    
    // Smooth Quintic easeInOut for ultra-luxurious motion
    const ease = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

    // Spherical Slerp for camera orientation direction vector
    const currentDir = new THREE.Vector3();
    const qStart = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), startDirRef.current);
    const qDest = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), destDirRef.current);
    const qCurrent = new THREE.Quaternion().copy(qStart).slerp(qDest, ease);
    currentDir.set(0, 0, 1).applyQuaternion(qCurrent);

    // Parabolic arc altitude bump mid-flight (Google Earth Fly-To effect)
    const arcBonus = Math.sin(ease * Math.PI) * Math.min(1.8, angularDistRef.current * 0.75);
    const currentRadius = (startDistRef.current * (1 - ease) + destDistRef.current * ease) + arcBonus;

    camera.position.copy(currentDir.multiplyScalar(currentRadius));
    camera.lookAt(0, 0, 0);

    if (t >= 1) {
      flyingRef.current = false;
      if (onFlightComplete) onFlightComplete();
    }
  });

  return null;
}

// Track zoom altitude in real time
function CameraAltitudeTracker({
  onAltitudeChange
}: {
  onAltitudeChange: (altitudeKm: number, isCityView: boolean) => void;
}) {
  const { camera } = useThree();

  useFrame(() => {
    const dist = camera.position.length();
    const altitudeUnits = Math.max(0.01, dist - GLOBE_RADIUS);
    const altitudeKm = Math.round(altitudeUnits * 3200);
    const isCity = dist < 2.45;
    onAltitudeChange(altitudeKm, isCity);
  });

  return null;
}

// Deep starry cosmic space background
function CosmicStarfield() {
  const points = useMemo(() => {
    const positions = new Float32Array(2500 * 3);
    for (let i = 0; i < 2500; i++) {
      const r = 30 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.065}
        color="#cce4ff"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

// Main Interactive Google Earth-style Globe Component with City View transition
export default function Globe3D() {
  const {
    legs, currentDay, activeLegId, setActiveLegId, setCurrentDay, totalDays,
    isCityView, setIsCityView
  } = useTripContext();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Layer switches (Google Earth style)
  const [showBorders, setShowBorders] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showAtmosphere, setShowAtmosphere] = useState(true);
  const [showFlightPaths, setShowFlightPaths] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);

  // Zoom & View state
  const [altitudeKm, setAltitudeKm] = useState(3200);
  const [flightTargetAltitude, setFlightTargetAltitude] = useState(2.6); // default orbit
  const [flightTrigger, setFlightTrigger] = useState(0);

  const activeLeg = legs.find((l) => l.id === activeLegId);
  const focusLat = activeLeg?.destination.coordinates.lat ?? 20;
  const focusLng = activeLeg?.destination.coordinates.lng ?? 0;

  // Fly to target when active leg changes (at orbit altitude)
  useEffect(() => {
    if (activeLeg) {
      setFlightTargetAltitude(2.6);
      setFlightTrigger((prev) => prev + 1);
    }
  }, [activeLegId]);

  const handleMarkerClick = useCallback((legId: string, startDay: number) => {
    setActiveLegId(legId);
    setCurrentDay(startDay);
  }, [setActiveLegId, setCurrentDay]);

  // Handle altitude update from camera frame: when zooming close, transition into City View
  const handleAltitudeChange = useCallback((altKm: number, cityActive: boolean) => {
    setAltitudeKm(altKm);
    if (altKm < 500 && !isCityView) {
      setIsCityView(true);
    }
  }, [isCityView, setIsCityView]);

  // Smooth Zoom actions
  const handleZoomIn = () => {
    if (controlsRef.current) {
      const cam = controlsRef.current.object;
      cam.position.multiplyScalar(0.82);
      controlsRef.current.update();
    }
  };

  const handleZoomOut = () => {
    if (controlsRef.current) {
      const cam = controlsRef.current.object;
      cam.position.multiplyScalar(1.22);
      controlsRef.current.update();
    }
  };

  const handleResetNorth = () => {
    if (controlsRef.current) {
      const cam = controlsRef.current.object;
      const dist = cam.position.length();
      cam.position.set(0, 0.4, dist);
      cam.lookAt(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleRecenter = () => {
    setFlightTargetAltitude(2.6);
    setFlightTrigger((prev) => prev + 1);
  };

  // Toggle between Orbit View and Street-level Satellite City View
  const handleToggleCityView = () => {
    setIsCityView(!isCityView);
  };

  return (
    <div className="w-full h-full canvas-container relative bg-[#040811] select-none">
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: '#030712' }}
        onCreated={({ gl }) => {
          gl.info.autoReset = false;
        }}
      >
        {/* Realistic Lighting for Satellite Earth */}
        <ambientLight intensity={0.5} color="#dbeafe" />
        <directionalLight position={[10, 5, 8]} intensity={1.5} color="#fffcf5" />
        <directionalLight position={[-10, -5, -8]} intensity={0.3} color="#1d4ed8" />

        {/* Deep starry cosmos */}
        <CosmicStarfield />

        {/* Photorealistic Earth & Atmosphere */}
        <Suspense fallback={null}>
          <EarthSurface
            showAtmosphere={showAtmosphere}
          />
        </Suspense>

        {/* Country Borders */}
        <CountryBorders visible={showBorders} />

        {/* Country Labels */}
        <CountryLabels visible={showLabels} />

        {/* Destination Markers with dynamic distance-based scaling (hidden in City View to avoid overlapping) */}
        {!isCityView && legs.map((leg) => (
          <DestinationMarker
            key={leg.id}
            lat={leg.destination.coordinates.lat}
            lng={leg.destination.coordinates.lng}
            label={leg.destination.name}
            isActive={leg.id === activeLegId}
            legNumber={leg.legNumber}
            onClick={() => handleMarkerClick(leg.id, leg.startDay)}
          />
        ))}

        {/* Flight Paths (hidden in City View) */}
        {!isCityView && showFlightPaths && legs.slice(1).map((leg, index) => {
          const prevLeg = legs[index];
          const legProgress = currentDay >= leg.startDay ? 1 :
            currentDay >= prevLeg.startDay ? (currentDay - prevLeg.startDay) / (leg.startDay - prevLeg.startDay) : 0;

          return (
            <FlightPath
              key={`path-${leg.id}`}
              fromLat={prevLeg.destination.coordinates.lat}
              fromLng={prevLeg.destination.coordinates.lng}
              toLat={leg.destination.coordinates.lat}
              toLng={leg.destination.coordinates.lng}
              isActive={leg.id === activeLegId || prevLeg.id === activeLegId}
              progress={legProgress}
            />
          );
        })}

        {/* Camera Flight transition */}
        <CameraFlightController
          targetLat={focusLat}
          targetLng={focusLng}
          targetAltitude={flightTargetAltitude}
          triggerFlight={flightTrigger}
        />

        {/* Camera real-time altitude & zoom detector */}
        <CameraAltitudeTracker onAltitudeChange={handleAltitudeChange} />

        {/* Orbit Controls: minDistance 2.06 allows zooming right down into city scale */}
        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          enablePan={false}
          minDistance={2.06}
          maxDistance={12}
          autoRotate={autoRotate && !isCityView}
          autoRotateSpeed={0.4}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.7}
        />
      </Canvas>

      {/* Top Left: Google Earth Brand & Day Counter */}
      <div className="absolute top-6 left-6 z-10 flex items-center gap-3">
        <div className="glass-strong rounded-2xl px-5 py-3 border border-white/10 shadow-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
            <GlobeIcon size={22} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-sky-400">
              TheTripButler 3D Earth
            </div>
            <div className="text-xl font-bold text-white flex items-baseline gap-1.5">
              <span>Day {currentDay}</span>
              <span className="text-xs font-normal text-slate-400">/ {totalDays}</span>
            </div>
          </div>
        </div>

        {activeLeg && (
          <div className="glass rounded-xl px-4 py-2.5 border border-white/10 text-xs hidden md:flex items-center gap-2 text-slate-200">
            <MapPin size={14} className="text-emerald-400" />
            <span className="font-semibold text-white">{activeLeg.destination.name}</span>
            <span className="text-slate-400">({activeLeg.destination.country})</span>
          </div>
        )}
      </div>

      {/* Top Center: City View Active Indicator & Quick Switch */}
      {isCityView && activeLeg && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 animate-fade-in">
          <div className="glass-strong rounded-full px-4 py-2 border border-sky-400/50 shadow-2xl flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
              <Building2 size={15} />
              <span>City Level: {activeLeg.destination.name}</span>
            </div>
            <button
              onClick={handleToggleCityView}
              className="ml-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[10px] font-medium transition-colors cursor-pointer"
            >
              Exit to Orbit ↺
            </button>
          </div>
        </div>
      )}

      {/* Top Right: Google Earth Layers Menu */}
      <div className="absolute top-6 right-20 z-10">
        <div className="relative">
          <button
            onClick={() => setLayersMenuOpen(!layersMenuOpen)}
            className={`glass-strong rounded-xl px-3.5 py-2.5 border flex items-center gap-2 text-xs font-medium transition-all ${
              layersMenuOpen ? 'border-sky-400 bg-sky-500/20 text-white' : 'border-white/10 hover:border-white/25 text-slate-200'
            }`}
          >
            <Layers size={15} className="text-sky-400" />
            <span>Map Layers</span>
          </button>

          {/* Layer toggles popup */}
          {layersMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl p-3 border border-white/15 shadow-2xl space-y-1 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                Display Layers
              </div>

              <button
                onClick={() => setShowBorders(!showBorders)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white/10 text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  Country Borders
                </span>
                {showBorders && <Check size={14} className="text-emerald-400" />}
              </button>

              <button
                onClick={() => setShowLabels(!showLabels)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white/10 text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Country Labels
                </span>
                {showLabels && <Check size={14} className="text-emerald-400" />}
              </button>

              <button
                onClick={() => setShowAtmosphere(!showAtmosphere)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white/10 text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  Atmosphere Glow
                </span>
                {showAtmosphere && <Check size={14} className="text-emerald-400" />}
              </button>

              <button
                onClick={() => setShowFlightPaths(!showFlightPaths)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white/10 text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Journey Routes
                </span>
                {showFlightPaths && <Check size={14} className="text-emerald-400" />}
              </button>

              <div className="pt-2 border-t border-white/10">
                <button
                  onClick={() => setAutoRotate(!autoRotate)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white/10 text-slate-200 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} className={autoRotate ? 'text-emerald-400 animate-spin' : 'text-slate-400'} />
                    Auto-Rotate Globe
                  </span>
                  {autoRotate && <Check size={14} className="text-emerald-400" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Right: Google Earth Navigation Control Dock */}
      <div className="absolute bottom-28 right-6 z-10 flex flex-col items-center gap-2">
        {/* Toggle City View vs Orbit View */}
        {activeLeg && (
          <button
            onClick={handleToggleCityView}
            className={`w-10 h-10 rounded-full glass-strong border flex items-center justify-center transition-all shadow-xl active:scale-95 ${
              isCityView
                ? 'border-sky-400 bg-sky-500/30 text-sky-200'
                : 'border-white/15 hover:border-sky-400/60 text-slate-200 hover:text-white'
            }`}
            title={isCityView ? 'Return to Orbit View' : 'Zoom into City View'}
          >
            <Building2 size={18} className={isCityView ? 'text-sky-300' : 'text-sky-400'} />
          </button>
        )}

        {/* Reset North Compass */}
        <button
          onClick={handleResetNorth}
          className="w-10 h-10 rounded-full glass-strong border border-white/15 hover:border-sky-400/60 flex items-center justify-center text-slate-200 hover:text-white transition-all shadow-xl active:scale-95"
          title="Reset heading to North"
        >
          <Compass size={19} className="text-sky-400" />
        </button>

        {/* Recenter on Active Leg */}
        <button
          onClick={handleRecenter}
          className="w-10 h-10 rounded-full glass-strong border border-white/15 hover:border-emerald-400/60 flex items-center justify-center text-slate-200 hover:text-white transition-all shadow-xl active:scale-95"
          title="Fly to active destination"
        >
          <Navigation size={17} className="text-emerald-400" />
        </button>

        {/* Zoom Controls Pill */}
        <div className="glass-strong rounded-2xl border border-white/15 flex flex-col p-1 shadow-2xl">
          <button
            onClick={handleZoomIn}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Zoom In"
          >
            <ZoomIn size={17} />
          </button>
          <div className="h-px bg-white/10 mx-1.5" />
          <button
            onClick={handleZoomOut}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut size={17} />
          </button>
        </div>
      </div>

      {/* Bottom Left: Google Earth Coordinate & Altitude Readout */}
      <div className="absolute bottom-24 left-6 z-10 pointer-events-none hidden sm:block">
        <div className="text-[11px] font-mono text-slate-400/90 flex items-center gap-3 glass px-3 py-1.5 rounded-lg border border-white/5">
          <span className="text-white font-medium">
            {isCityView ? `🏙️ City Mode (${activeLeg?.destination.name || 'Local'})` : '🌍 Orbit Mode'}
          </span>
          <span>•</span>
          <span>Altitude: {altitudeKm.toLocaleString()} km</span>
          <span>•</span>
          <span>
            {Math.abs(focusLat).toFixed(2)}°{focusLat >= 0 ? 'N' : 'S'}{' '}
            {Math.abs(focusLng).toFixed(2)}°{focusLng >= 0 ? 'E' : 'W'}
          </span>
        </div>
      </div>
    </div>
  );
}
