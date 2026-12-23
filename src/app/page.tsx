'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TripProvider, useTripContext } from '@/context/TripContext';
import SetupForm from '@/components/SetupForm';
import ItineraryPanel from '@/components/ItineraryPanel';
import TimelineScrubber from '@/components/TimelineScrubber';
import AnimatedDestinationBackdrop from '@/components/AnimatedDestinationBackdrop';
import { PanelLeftClose, PanelLeft } from 'lucide-react';

// Dynamic import for the 3D Globe to avoid SSR issues with Three.js
const Globe3D = dynamic(() => import('@/components/Globe3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 border-accent/30 border-t-accent animate-spin mx-auto mb-4" />
        <p className="text-text-tertiary text-sm">Loading 3D Globe...</p>
      </div>
    </div>
  ),
});

// Dynamic import for high-resolution Satellite City View (Leaflet)
const SatelliteCityView = dynamic(() => import('@/components/SatelliteCityView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full border-2 border-sky-400/30 border-t-sky-400 animate-spin mx-auto mb-3" />
        <p className="text-sky-300 text-xs font-mono">Zooming into Street-Level Satellite View...</p>
      </div>
    </div>
  ),
});

function TripApp() {
  const {
    showSetup, legs, panelState, setPanelState,
    isCityView, setIsCityView, activeLegId
  } = useTripContext();
  // Track whether the globe has ever been shown so we can keep it
  // mounted once created (avoids removeChild errors on re-render)
  const [globeReady, setGlobeReady] = useState(false);

  const activeLeg = legs.find((l) => l.id === activeLegId) || legs[0];

  useEffect(() => {
    if (!showSetup && legs.length > 0) {
      setGlobeReady(true);
    }
  }, [showSetup, legs]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#040811]">
      {/* Globe view — Smooth cross-fade and scale transition */}
      <div
        className={`absolute inset-0 flex flex-col bg-background overflow-hidden transition-all duration-700 ease-in-out ${
          showSetup
            ? 'opacity-0 scale-105 pointer-events-none'
            : 'opacity-100 scale-100 pointer-events-auto'
        }`}
        aria-hidden={showSetup}
      >
        {/* Main split view */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* 3D Globe / Satellite City View Container */}
          <div className="flex-1 relative overflow-hidden">
            {globeReady && <Globe3D />}

            {/* High-Resolution Satellite Aerial City View Overlay */}
            {isCityView && activeLeg && (
              <div className="absolute inset-0 z-20">
                <SatelliteCityView
                  leg={activeLeg}
                  onExitToOrbit={() => setIsCityView(false)}
                />
              </div>
            )}

            {/* Panel toggle with smooth hover & scale */}
            <button
              onClick={() => setPanelState(panelState === 'collapsed' ? 'expanded' : 'collapsed')}
              className="absolute top-6 right-6 z-30 glass rounded-xl p-2.5 hover:bg-surface-hover text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
              title={panelState === 'collapsed' ? 'Show itinerary' : 'Hide itinerary'}
            >
              {panelState === 'collapsed' ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>

          {/* Itinerary sidebar - Silky smooth slide & width transition */}
          <div
            className={`border-border-subtle bg-background flex flex-col overflow-hidden transition-all duration-500 ease-in-out ${
              panelState === 'collapsed'
                ? 'w-0 max-w-0 opacity-0 translate-x-8 border-l-0 pointer-events-none'
                : 'w-[420px] max-w-[45vw] opacity-100 translate-x-0 border-l'
            }`}
          >
            <div className="w-[420px] max-w-[45vw] h-full flex flex-col">
              <ItineraryPanel />
            </div>
          </div>
        </div>

        {/* Bottom timeline with smooth slide */}
        <div className="transition-transform duration-500 ease-out">
          <TimelineScrubber />
        </div>
      </div>

      {/* Setup form with Animated Destination Backdrop — Smooth cross-fade and scale */}
      <div
        className={`absolute inset-0 overflow-y-auto overflow-x-hidden bg-[#040811] transition-all duration-700 ease-in-out ${
          showSetup
            ? 'opacity-100 scale-100 pointer-events-auto z-40'
            : 'opacity-0 scale-95 pointer-events-none -z-10'
        }`}
      >
        {/* Animated collection of travel destinations as backdraft */}
        <AnimatedDestinationBackdrop />

        {/* Setup Form Container */}
        <div className="relative z-10">
          <SetupForm />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <TripProvider>
      <TripApp />
    </TripProvider>
  );
}
