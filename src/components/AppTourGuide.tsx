'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import {
  Compass, Globe, Satellite, MapPin, Calendar, Sparkles,
  Sliders, Download, Mail, CheckSquare, Search, Layers,
  ChevronLeft, ChevronRight, X, Minus, HelpCircle,
  ArrowLeftRight, Navigation
} from 'lucide-react';

export type TourView = 'setup' | 'globe' | 'satellite';

interface TourItem {
  label: string;
  detail: string;
}

interface TourStep {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: TourItem[];
}

const STORAGE_KEY = 'tripbutler_tour_dont_show_v1';
const STORAGE_EVENT = 'tripbutler-tour-pref-change';

function subscribeTourPref(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getTourPrefSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getTourPrefServerSnapshot(): boolean | null {
  return null;
}

const VIEW_META: Record<TourView, { label: string; shortLabel: string; icon: React.ReactNode }> = {
  setup: {
    label: 'Trip Setup',
    shortLabel: 'Setup',
    icon: <Compass size={13} aria-hidden="true" />,
  },
  globe: {
    label: '3D Globe & Itinerary',
    shortLabel: '3D Globe',
    icon: <Globe size={13} aria-hidden="true" />,
  },
  satellite: {
    label: 'Satellite City View',
    shortLabel: 'Satellite',
    icon: <Satellite size={13} aria-hidden="true" />,
  },
};

const TOUR_STEPS: Record<TourView, TourStep[]> = {
  setup: [
    {
      title: 'Trip Name, Date & Sample Tours',
      subtitle: 'Start from scratch or load a ready-made multi-stop route.',
      icon: <Calendar size={16} className="text-accent" aria-hidden="true" />,
      items: [
        { label: 'Trip Name & Start Date', detail: 'Name your itinerary and pick your departure date for calendar scheduling.' },
        { label: 'Philippines Tour / World Tour', detail: 'One-click buttons to populate 3-stop or 10-stop curated sample journeys.' },
      ],
    },
    {
      title: 'Destination Inputs & Row Controls',
      subtitle: 'Customize every stop—coordinates auto-geotag as you type.',
      icon: <MapPin size={16} className="text-emerald-400" aria-hidden="true" />,
      items: [
        { label: 'City / Country / Days', detail: 'Enter any city, island, or park, its country, and how many days (1–30) you will stay.' },
        { label: 'Travel Mode & Duration', detail: 'Choose Flight, Drive, Train, or Ferry and optionally enter travel duration (e.g. 1h 15m).' },
        { label: 'Up / Remove / Down & + Add', detail: 'Reorder or delete stops on each row, click + Add Destination, or tap Popular Destination chips.' },
      ],
    },
    {
      title: 'Generate Journey & Scene Bar',
      subtitle: 'Launch your 3D trip or explore scenic backdrops.',
      icon: <Sparkles size={16} className="text-amber-400" aria-hidden="true" />,
      items: [
        { label: 'Generate 3D Journey', detail: 'Activates once you have at least 2 destinations; launches the interactive 3D Globe.' },
        { label: 'Dynamic Scene Selection Bar', detail: 'Below the form: use Prev / Pause / Next, Sun brightness toggle, scene chips, or + Add Scene.' },
      ],
    },
  ],
  globe: [
    {
      title: '3D Orbital Globe & HUD Controls',
      subtitle: 'Explore your route in 3D space with interactive camera tools.',
      icon: <Layers size={16} className="text-sky-400" aria-hidden="true" />,
      items: [
        { label: 'Orbit, Zoom & City Pins', detail: 'Drag to rotate the globe, scroll to zoom, and click any numbered city marker to focus.' },
        { label: 'Top-Right HUD Buttons', detail: 'Toggle Map Layers (styles, routes, labels), Show/Hide Itinerary Panel, or Quick Export when collapsed.' },
        { label: 'Bottom-Right Control Dock', detail: 'Zoom into Satellite City View, Reset Heading to North, Fly to Active Stop, and Zoom In / Out.' },
      ],
    },
    {
      title: 'Itinerary Panel & Curated Picking',
      subtitle: 'Review day-by-day plans and hand-pick your favorite activities.',
      icon: <CheckSquare size={16} className="text-accent" aria-hidden="true" />,
      items: [
        { label: 'Pick / Check Toggle', detail: 'Click the check button on any activity to add or remove it from your curated picked schedule.' },
        { label: 'Picked Counter & Links', detail: 'Track your curated count, Clear picks anytime, or open hotel, map, and booking badges.' },
      ],
    },
    {
      title: 'Interactive Timeline Scrubber',
      subtitle: 'Animate your trip day by day along the bottom bar.',
      icon: <Sliders size={16} className="text-amber-400" aria-hidden="true" />,
      items: [
        { label: 'Destination Segments & Slider', detail: 'Click any city block or drag the day slider to jump straight to that day and auto-scroll the itinerary.' },
        { label: 'Playback & Edit Trip', detail: 'Use Previous, Play/Pause, and Next buttons to tour your route, or click Edit Trip to modify stops.' },
      ],
    },
    {
      title: 'Download & Email Curated Schedules',
      subtitle: 'Take your picked schedule offline or send it to your inbox.',
      icon: <Download size={16} className="text-emerald-400" aria-hidden="true" />,
      items: [
        { label: 'Export / Email Buttons', detail: 'Open from the Itinerary header (or floating Export button) and switch between Picked vs Full itinerary.' },
        { label: 'Downloads & Email Tab', detail: 'Download Calendar (.ics), Markdown (.md), Print/PDF, Copy text, or email directly / open in your Mail app.' },
      ],
    },
  ],
  satellite: [
    {
      title: 'Place Search & Local Landmarks',
      subtitle: 'Inspect street-level aerial imagery around your active stop.',
      icon: <Search size={16} className="text-sky-400" aria-hidden="true" />,
      items: [
        { label: 'Search Places Input', detail: 'Type landmarks, restaurants, or hotels to locate them on the map; click × to clear search.' },
        { label: 'Landmark Markers & Cards', detail: 'Click any map pin to inspect details, coordinates, and nearby info.' },
      ],
    },
    {
      title: 'Satellite Dock & Return to Orbit',
      subtitle: 'Switch map overlays, explore ground view, or return to the globe.',
      icon: <Navigation size={16} className="text-accent" aria-hidden="true" />,
      items: [
        { label: 'Bottom-Right Controls', detail: 'Open Google Street View (Pegman), toggle Hybrid Labels On/Off, Recenter to North, and Zoom In / Out.' },
        { label: 'Return to 3D Orbit', detail: 'Use the top-left Back to Orbit button anytime to fly back out to the 3D Globe.' },
      ],
    },
  ],
};

interface AppTourGuideProps {
  currentView: TourView;
}

export default function AppTourGuide({ currentView }: AppTourGuideProps) {
  // Hydration-safe preference from localStorage (null during SSR)
  const storedDontShow = useSyncExternalStore(
    subscribeTourPref,
    getTourPrefSnapshot,
    getTourPrefServerSnapshot
  );

  // Per-view UI state that automatically resets whenever currentView changes
  const [viewMode, setViewMode] = useState<{
    forView: TourView;
    mode: 'open' | 'minimized' | 'closed';
  } | null>(null);
  const [tabOverride, setTabOverride] = useState<{
    forView: TourView;
    tab: TourView;
  } | null>(null);
  const [stepState, setStepState] = useState<{
    key: string;
    index: number;
  }>({ key: `${currentView}:${currentView}`, index: 0 });
  const [dockSide, setDockSide] = useState<'left' | 'right'>('left');

  const dontShow = storedDontShow === true;
  const effectiveMode: 'open' | 'minimized' | 'closed' =
    viewMode && viewMode.forView === currentView
      ? viewMode.mode
      : dontShow
        ? 'closed'
        : 'open';

  const isOpen = effectiveMode !== 'closed';
  const isMinimized = effectiveMode === 'minimized';

  const activeTab: TourView =
    tabOverride && tabOverride.forView === currentView
      ? tabOverride.tab
      : currentView;

  const stepKey = `${currentView}:${activeTab}`;
  const stepIndex = stepState.key === stepKey ? stepState.index : 0;

  // Close with Escape key
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewMode({ forView: currentView, mode: 'closed' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isMinimized, currentView]);

  if (storedDontShow === null) return null;

  const steps = TOUR_STEPS[activeTab];
  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const currentStep = steps[safeIndex];

  const handleToggleDontShow = (checked: boolean) => {
    try {
      if (checked) {
        window.localStorage.setItem(STORAGE_KEY, 'true');
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    // Keep window open for the current view until user clicks Got it / Close
    setViewMode({ forView: currentView, mode: 'open' });
  };

  const handleSwitchTab = (tab: TourView) => {
    setTabOverride({ forView: currentView, tab });
    setStepState({ key: `${currentView}:${tab}`, index: 0 });
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      setStepState({ key: stepKey, index: safeIndex - 1 });
    }
  };

  const handleNext = () => {
    if (safeIndex < steps.length - 1) {
      setStepState({ key: stepKey, index: safeIndex + 1 });
    } else {
      setViewMode({ forView: currentView, mode: 'closed' });
    }
  };

  // Position cleanly above TimelineScrubber on globe/satellite views, and at bottom corner on setup view
  const positionClasses =
    currentView === 'setup'
      ? dockSide === 'left'
        ? 'bottom-3 left-3 sm:bottom-5 sm:left-5'
        : 'bottom-3 right-3 sm:bottom-5 sm:right-5'
      : dockSide === 'left'
        ? 'bottom-[134px] sm:bottom-[152px] short:bottom-[72px] left-3 sm:left-5'
        : 'bottom-[134px] sm:bottom-[152px] short:bottom-[72px] right-3 sm:right-5';

  // Floating trigger pill when closed or minimized
  if (!isOpen || isMinimized) {
    return (
      <div className={`fixed z-50 ${positionClasses} pb-safe`}>
        <button
          type="button"
          onClick={() => {
            setTabOverride(null);
            setViewMode({ forView: currentView, mode: 'open' });
          }}
          aria-label="Open interactive app tour and tutorial"
          title="App Tour & Controls Guide"
          className="min-h-[40px] px-3.5 py-2 rounded-full glass-strong border border-accent/40 hover:border-accent text-xs font-semibold text-text-primary hover:text-accent shadow-2xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <HelpCircle size={15} className="text-accent" aria-hidden="true" />
          <span>App Tour</span>
          <span className="hidden sm:inline text-[10px] font-normal text-text-tertiary">
            · {VIEW_META[currentView].shortLabel}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside
      role="dialog"
      aria-label="Interactive website tour and tutorial"
      className={`fixed z-50 ${positionClasses} w-[calc(100vw-1.5rem)] max-w-[390px] max-h-[72dvh] short:max-h-[78dvh] flex flex-col glass-strong rounded-2xl border border-accent/35 shadow-2xl shadow-black/60 backdrop-blur-xl animate-smooth-in pb-safe`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5 border-b border-border-subtle flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-accent/15 border border-accent/35 flex items-center justify-center flex-shrink-0">
            <HelpCircle size={15} className="text-accent" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-text-primary tracking-wide uppercase truncate">
                Quick Tour &amp; Guide
              </h2>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-surface border border-border-subtle text-text-secondary">
                {safeIndex + 1}/{steps.length}
              </span>
            </div>
            <p className="text-[11px] text-text-tertiary truncate">
              {VIEW_META[activeTab].label}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => setDockSide((s) => (s === 'left' ? 'right' : 'left'))}
            aria-label={`Move tour window to ${dockSide === 'left' ? 'right' : 'left'} side`}
            title={`Move to ${dockSide === 'left' ? 'right' : 'left'}`}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <ArrowLeftRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode({ forView: currentView, mode: 'minimized' })}
            aria-label="Minimize tour window"
            title="Minimize"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode({ forView: currentView, mode: 'closed' })}
            aria-label="Close tour window"
            title="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* View Chapter Tabs */}
      <div className="grid grid-cols-3 gap-1 px-3 py-2 border-b border-border-subtle bg-surface/60 flex-shrink-0">
        {(['setup', 'globe', 'satellite'] as TourView[]).map((tab) => {
          const isSelected = activeTab === tab;
          const isCurrentPage = currentView === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleSwitchTab(tab)}
              className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-accent/20 border-accent/45 text-accent'
                  : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-hover'
              }`}
            >
              {VIEW_META[tab].icon}
              <span className="truncate">{VIEW_META[tab].shortLabel}</span>
              {isCurrentPage && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0"
                  title="Current view"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="px-4 py-3.5 overflow-y-auto flex-1 min-h-0">
        <div className="flex items-start gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-xl bg-surface border border-border-subtle flex items-center justify-center flex-shrink-0 mt-0.5">
            {currentStep.icon}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-text-primary leading-snug">
              {currentStep.title}
            </h3>
            <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
              {currentStep.subtitle}
            </p>
          </div>
        </div>

        <ul className="space-y-2">
          {currentStep.items.map((item) => (
            <li
              key={item.label}
              className="p-2.5 rounded-xl bg-surface/80 border border-border-subtle"
            >
              <div className="text-xs font-semibold text-accent mb-0.5 flex items-center gap-1.5">
                {item.label === 'Downloads & Email Tab' && <Mail size={12} aria-hidden="true" />}
                <span>{item.label}</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>

        {/* Step Progress Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-3.5">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepState({ key: stepKey, index: idx })}
              aria-label={`Go to step ${idx + 1}: ${s.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === safeIndex
                  ? 'w-5 bg-accent'
                  : 'w-1.5 bg-border hover:bg-text-tertiary'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Footer: Do Not Show Tick Box + Prev/Next */}
      <div className="px-4 py-3 border-t border-border-subtle bg-surface/60 rounded-b-2xl flex items-center justify-between gap-2 flex-shrink-0">
        <label className="flex items-center gap-2 text-xs text-text-secondary hover:text-text-primary cursor-pointer select-none min-h-[36px]">
          <input
            type="checkbox"
            checked={dontShow}
            onChange={(e) => handleToggleDontShow(e.target.checked)}
            className="w-4 h-4 rounded border-border accent-emerald-400 cursor-pointer"
          />
          <span>Do not show again</span>
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safeIndex === 0}
            className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-surface hover:bg-surface-hover border border-border-subtle text-xs font-medium text-text-secondary hover:text-text-primary disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1 transition-colors cursor-pointer"
          >
            <ChevronLeft size={13} aria-hidden="true" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-on-accent text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{safeIndex < steps.length - 1 ? 'Next' : 'Got it'}</span>
            {safeIndex < steps.length - 1 && <ChevronRight size={13} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
