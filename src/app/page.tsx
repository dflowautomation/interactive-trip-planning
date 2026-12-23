'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TripProvider, useTripContext } from '@/context/TripContext';
import SetupForm from '@/components/SetupForm';
import ItineraryPanel from '@/components/ItineraryPanel';
import TimelineScrubber from '@/components/TimelineScrubber';
import AnimatedDestinationBackdrop from '@/components/AnimatedDestinationBackdrop';
import ExportScheduleModal from '@/components/ExportScheduleModal';
import AppTourGuide, { TourView } from '@/components/AppTourGuide';
import ThemeToggle from '@/components/ThemeToggle';
import { PanelLeftClose, PanelLeft, Share2 } from 'lucide-react';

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
    isCityView, setIsCityView, activeLegId, pickedActivityKeys,
  } = useTripContext();
  // Track whether the globe has ever been shown so we can keep it
  // mounted once created (avoids removeChild errors on re-render)
  const [globeReady, setGlobeReady] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportInitialTab, setExportInitialTab] = useState<'download' | 'email'>('download');

  const activeLeg = legs.find((l) => l.id === activeLegId) || legs[0];
  const isPanelOpen = panelState !== 'collapsed';
  const currentTourView: TourView = showSetup ? 'setup' : isCityView ? 'satellite' : 'globe';

  useEffect(() => {
    if (!showSetup && legs.length > 0 && !globeReady) {
      const id = requestAnimationFrame(() => setGlobeReady(true));
      return () => cancelAnimationFrame(id);
    }
  }, [showSetup, legs.length, globeReady]);

  const handleOpenExport = (tab: 'download' | 'email' = 'download') => {
    setExportInitialTab(tab);
    setExportModalOpen(true);
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-[#040811]">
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
        <div className="flex-1 flex overflow-hidden relative min-h-0">
          {/* 3D Globe / Satellite City View Container */}
          <div className="flex-1 relative overflow-hidden min-w-0 min-h-0 isolate z-0">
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

            {/* Quick Export button when itinerary panel is collapsed */}
            {!isPanelOpen && legs.length > 0 && (
              <button
                type="button"
                onClick={() => handleOpenExport('download')}
                aria-label="Export or email itinerary"
                title="Export / Email Schedule"
                className="absolute top-3 right-[124px] sm:top-5 sm:right-[184px] short:right-[132px] z-30 min-w-[44px] min-h-[44px] short:min-w-[38px] short:min-h-[38px] glass-strong border border-accent/40 hover:border-accent rounded-xl px-2.5 sm:px-3.5 text-accent hover:bg-accent/15 flex items-center justify-center gap-1.5 text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
              >
                <Share2 size={16} aria-hidden="true" />
                <span className="hidden md:inline short:hidden">Export</span>
              </button>
            )}

            {/* Panel toggle with smooth hover & scale */}
            <button
              type="button"
              onClick={() => setPanelState(isPanelOpen ? 'collapsed' : 'expanded')}
              aria-label={isPanelOpen ? 'Hide itinerary panel' : 'Show itinerary panel'}
              aria-expanded={isPanelOpen}
              className="absolute top-3 right-3 sm:top-5 sm:right-5 z-30 min-w-[44px] min-h-[44px] short:min-w-[38px] short:min-h-[38px] glass-strong border border-border hover:border-accent/50 rounded-xl flex items-center justify-center hover:bg-surface-hover text-text-primary transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
              title={isPanelOpen ? 'Hide itinerary' : 'Show itinerary'}
            >
              {isPanelOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
            </button>
          </div>

          {/* Mobile / short-landscape backdrop scrim when overlay sheet/drawer is open */}
          {isPanelOpen && (
            <div
              onClick={() => setPanelState('collapsed')}
              className="md:hidden short:block fixed inset-0 z-30 bg-black/55 backdrop-blur-[2px] transition-opacity"
              aria-hidden="true"
            />
          )}

          {/* Itinerary sidebar:
              - Mobile portrait (<768px): slide-up bottom sheet (74dvh)
              - Mobile landscape (<=500px tall, any width): right-side overlay drawer
              - Tablet & Desktop (md+ & >500px tall): smooth side-by-side collapsible split */}
          <div
            className={`bg-background flex flex-col overflow-hidden transition-all duration-300 ease-in-out
              fixed z-40 inset-x-0 bottom-0 h-[74dvh] rounded-t-3xl border-t border-white/15 shadow-2xl
              md:static md:z-auto md:inset-auto md:h-full md:rounded-none md:border-t-0 md:shadow-none md:border-border-subtle
              short:fixed short:z-40 short:inset-y-0 short:right-0 short:left-auto short:bottom-auto short:h-full short:rounded-t-none short:rounded-l-2xl short:border-t-0 short:border-l short:border-white/15 short:shadow-2xl
              ${
                isPanelOpen
                  ? 'translate-y-0 opacity-100 pointer-events-auto md:w-[320px] lg:w-[380px] xl:w-[420px] md:translate-x-0 md:border-l short:w-[360px] short:max-w-[85vw] short:translate-x-0'
                  : 'translate-y-full opacity-0 pointer-events-none md:w-0 md:max-w-0 md:translate-x-8 md:border-l-0 short:w-0 short:max-w-0 short:translate-y-0 short:translate-x-full short:border-l-0'
              }`}
          >
            <div className="w-full md:w-[320px] lg:w-[380px] xl:w-[420px] short:w-[360px] short:max-w-[85vw] h-full flex flex-col">
              <ItineraryPanel
                onOpenExport={handleOpenExport}
                onCloseMobile={() => setPanelState('collapsed')}
              />
            </div>
          </div>
        </div>

        {/* Bottom timeline with smooth slide */}
        <div className="transition-transform duration-500 ease-out flex-shrink-0">
          <TimelineScrubber />
        </div>
      </div>

      {/* Setup form with Animated Destination Backdrop — Smooth cross-fade and scale */}
      <div
        className={`absolute inset-0 overflow-hidden bg-[#040811] transition-all duration-700 ease-in-out ${
          showSetup
            ? 'opacity-100 scale-100 pointer-events-auto z-40'
            : 'opacity-0 scale-95 pointer-events-none -z-10'
        }`}
      >
        {showSetup && (
          <>
            <div className="fixed top-3 left-3 sm:top-5 sm:left-5 z-50 pt-safe">
              <ThemeToggle />
            </div>
            <AnimatedDestinationBackdrop>
              <SetupForm />
            </AnimatedDestinationBackdrop>
          </>
        )}
      </div>

      {/* Export & Email Curated Schedule Modal */}
      <ExportScheduleModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        pickedActivityKeys={pickedActivityKeys}
        initialTab={exportInitialTab}
      />

      {/* Floating Website Tour & Controls Tutorial */}
      <AppTourGuide currentView={currentTourView} />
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
