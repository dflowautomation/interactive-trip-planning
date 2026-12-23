'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin, Play, Pause, ChevronLeft, ChevronRight,
  Sparkles, Compass, Plus, Sun
} from 'lucide-react';
import { useTripContext } from '@/context/TripContext';
import { getCoordinates } from '@/lib/geocoding';

export interface TravelBackdropItem {
  id: string;
  name: string;
  country: string;
  region: string;
  tagline: string;
  description: string;
  coordinates: string;
  imageUrl: string;
  themeColor: string;
}

export const BACKDROP_DESTINATIONS: TravelBackdropItem[] = [
  {
    id: 'elnido',
    name: 'El Nido, Palawan',
    country: 'Philippines',
    region: 'Southeast Asia',
    tagline: 'Emerald Lagoons & Secret Beaches',
    description: 'Towering karst limestone islands rising dramatically from crystalline turquoise waters.',
    coordinates: '11°11\'44"N 119°24\'27"E',
    imageUrl: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#34d399',
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    region: 'East Asia',
    tagline: 'Cyberpunk Skyline & Ancient Shrines',
    description: 'Neon-lit Shibuya crossing, historic Senso-ji temple, and world-renowned culinary mastery.',
    coordinates: '35°41\'22"N 139°41\'30"E',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#38bdf8',
  },
  {
    id: 'boracay',
    name: 'Boracay Island',
    country: 'Philippines',
    region: 'Southeast Asia',
    tagline: 'World-Renowned White Beach',
    description: 'Four kilometers of powdery soft white sand and breathtaking paraw sailboat sunsets.',
    coordinates: '11°58\'02"N 121°55\'29"E',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#f59e0b',
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    region: 'Europe',
    tagline: 'City of Lights & Grand Boulevards',
    description: 'The golden silhouette of the Eiffel Tower, classical Parisian balconies, and the Seine at dusk.',
    coordinates: '48°51\'24"N 2°21\'08"E',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#ec4899',
  },
  {
    id: 'swissalps',
    name: 'Zermatt & Matterhorn',
    country: 'Switzerland',
    region: 'Central Europe',
    tagline: 'Alpine Majesty & Glacial Lakes',
    description: 'Iconic triangular peak of the Matterhorn mirrored in still glacial mountain tarns.',
    coordinates: '45°58\'35"N 7°44\'58"E',
    imageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#a78bfa',
  },
  {
    id: 'sanfrancisco',
    name: 'San Francisco',
    country: 'United States',
    region: 'North America',
    tagline: 'Golden Gate & Pacific Mist',
    description: 'The soaring terracotta towers of the Golden Gate Bridge immersed in Pacific fog.',
    coordinates: '37°49\'03"N 122°28\'42"W',
    imageUrl: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#f97316',
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    region: 'East Asia',
    tagline: 'Historic Pagodas & Bamboo Forests',
    description: 'Centuries of cultural heritage with thousands of vermilion torii gates and lantern-lit alleyways.',
    coordinates: '35°00\'42"N 135°46\'05"E',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#fb7185',
  },
  {
    id: 'yosemite',
    name: 'Yosemite Valley',
    country: 'United States',
    region: 'North America',
    tagline: 'Granite Monoliths & Starry Skies',
    description: 'El Capitan and Half Dome standing majestic above pine-carpeted alpine meadows.',
    coordinates: '37°44\'55"N 119°35\'58"W',
    imageUrl: 'https://images.unsplash.com/photo-1426604966848-d7adac402bff?auto=format&fit=crop&w=2000&q=80',
    themeColor: '#10b981',
  },
];

interface AnimatedDestinationBackdropProps {
  children?: React.ReactNode;
}

export default function AnimatedDestinationBackdrop({ children }: AnimatedDestinationBackdropProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [brightnessMode, setBrightnessMode] = useState<'vibrant' | 'balanced'>('vibrant');
  const { destinations, updateDestination, addDestination } = useTripContext();

  const activeDest = BACKDROP_DESTINATIONS[currentIndex];
  const timerDuration = 7000; // 7 seconds per slide

  // Auto rotation timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = 100;
    const step = (interval / timerDuration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((idx) => (idx + 1) % BACKDROP_DESTINATIONS.length);
          return 0;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isPlaying, currentIndex]);

  const handleSelectIndex = (idx: number) => {
    setCurrentIndex(idx);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + BACKDROP_DESTINATIONS.length) % BACKDROP_DESTINATIONS.length);
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % BACKDROP_DESTINATIONS.length);
    setProgress(0);
  };

  // Quick add current destination into trip itinerary (atomic, no stale closure)
  const handleQuickAdd = () => {
    const cityName = activeDest.name.split(',')[0].trim();
    const coords = getCoordinates(cityName, activeDest.country);
    const emptyDest = destinations.find((d) => !d.name.trim());
    if (emptyDest) {
      updateDestination(emptyDest.id, {
        name: cityName,
        country: activeDest.country,
        coordinates: coords,
      });
    } else {
      addDestination({
        name: cityName,
        country: activeDest.country,
        coordinates: coords,
      });
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Full-Screen Pinned Background Layer (never scrolls away, zero black gap below) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        {/* Background Image Slideshow with Ken Burns Smooth Zoom */}
        {BACKDROP_DESTINATIONS.map((dest, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={dest.id}
              className={`absolute inset-0 transition-opacity duration-1200 ease-in-out ${
                isActive ? 'opacity-100 z-1' : 'opacity-0 z-0'
              }`}
            >
              <div
                className={`w-full h-full bg-cover bg-center transition-all duration-1000 ease-out ${
                  brightnessMode === 'vibrant'
                    ? 'brightness-[1.20] saturate-[1.24] contrast-[1.04]'
                    : 'brightness-[1.05] saturate-[1.12]'
                } ${isActive ? 'animate-ken-burns' : ''}`}
                style={{
                  backgroundImage: `url(${dest.imageUrl})`,
                }}
              />
            </div>
          );
        })}

        {/* Atmospheric Soft Vignette (Luminous & Bright so the scenic destinations shine through) */}
        <div
          className={`absolute inset-0 z-2 transition-opacity duration-700 ease-in-out ${
            brightnessMode === 'vibrant'
              ? 'bg-gradient-to-t from-[#040811]/60 via-[#040811]/20 to-transparent'
              : 'bg-gradient-to-t from-[#040811]/80 via-[#040811]/40 to-black/20'
          }`}
        />
        <div
          className={`absolute inset-0 z-2 transition-opacity duration-700 ease-in-out ${
            brightnessMode === 'vibrant' ? 'opacity-20' : 'opacity-40'
          }`}
          style={{
            background: 'radial-gradient(ellipse at center, transparent 65%, rgba(4,8,17,0.6) 100%)',
          }}
        />

        {/* Tech Grid Pattern Texture Overlay */}
        <div
          className="absolute inset-0 z-3 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(79, 209, 165, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 209, 165, 0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ambient Floating Luminous Light Motes */}
        <div className="absolute inset-0 z-3 overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] left-[15%] w-2 h-2 rounded-full bg-emerald-400/40 blur-[1px] animate-float-particle" style={{ animationDelay: '0s' }} />
          <div className="absolute top-[45%] right-[20%] w-3 h-3 rounded-full bg-sky-400/40 blur-[2px] animate-float-particle" style={{ animationDelay: '2.5s' }} />
          <div className="absolute bottom-[30%] left-[30%] w-2 h-2 rounded-full bg-amber-400/40 blur-[1px] animate-float-particle" style={{ animationDelay: '4.8s' }} />
          <div className="absolute top-[70%] right-[35%] w-2.5 h-2.5 rounded-full bg-teal-300/30 blur-[2px] animate-float-particle" style={{ animationDelay: '1.2s' }} />
        </div>
      </div>

      {/* Top Right: Live Destination Spotlight Badge (wide screens only so it never overlaps the wider form) */}
      <div className="absolute top-6 right-6 z-20 pointer-events-auto hidden min-[1680px]:block short:hidden">
        <div
          key={activeDest.id}
          className="glass-strong rounded-2xl p-3.5 border border-white/10 max-w-xs shadow-2xl backdrop-blur-xl transition-all duration-300 animate-smooth-in hover:border-white/20"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 flex items-center gap-1 transition-colors duration-300"
              style={{ color: activeDest.themeColor }}
            >
              <Sparkles size={10} />
              Featured Destination
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {currentIndex + 1} / {BACKDROP_DESTINATIONS.length}
            </span>
          </div>

          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <MapPin size={13} style={{ color: activeDest.themeColor }} />
            <span>{activeDest.name}</span>
            <span className="text-xs font-normal text-slate-400">({activeDest.country})</span>
          </h3>

          <p className="text-[11px] text-slate-300 mt-1 leading-snug">
            {activeDest.tagline}
          </p>

          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
            <span className="font-mono text-slate-400 flex items-center gap-1">
              <Compass size={11} className="text-sky-400" />
              {activeDest.coordinates}
            </span>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold border border-emerald-400/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Add to Itinerary"
            >
              <Plus size={11} />
              <span>Add to Trip</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Foreground Column: Input Window + Dynamic Scene Selection Bar Always Below */}
      <div className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden">
        <div className="min-h-full flex flex-col items-center justify-center px-3 sm:px-6 py-6 sm:py-10 short:py-4 gap-5 sm:gap-6 pb-safe">
          {children}

          {/* Dynamic Scene Selection Bar — always positioned below the input window */}
          <div className="w-full max-w-5xl flex flex-col items-center gap-1.5 sm:gap-2 pointer-events-auto">
            {/* Progress Bar for Current Destination */}
            <div className="w-40 sm:w-48 h-0.5 bg-white/15 rounded-full overflow-hidden mb-0.5 short:hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-100 ease-linear rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Thumbnail Selector Rail */}
            <div className="glass-strong rounded-2xl p-1.5 border border-white/15 shadow-2xl flex items-center gap-1.5 max-w-full overflow-x-auto scrollbar-none backdrop-blur-xl">
              {/* Controls: Prev, Pause/Play, Next, Brightness */}
              <div className="flex items-center gap-1 pr-1 border-r border-white/10 flex-shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous destination backdrop"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Previous Destination"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? 'Pause backdrop slideshow' : 'Resume backdrop slideshow'}
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title={isPlaying ? 'Pause Slideshow' : 'Resume Slideshow'}
                >
                  {isPlaying ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next destination backdrop"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Next Destination"
                >
                  <ChevronRight size={15} />
                </button>
                <div className="w-px h-3.5 bg-white/15 my-auto" />
                <button
                  type="button"
                  onClick={() => setBrightnessMode((m) => (m === 'vibrant' ? 'balanced' : 'vibrant'))}
                  aria-label="Toggle backdrop brightness mode"
                  className="w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                  title={brightnessMode === 'vibrant' ? 'Brightness: Extra Vibrant (Click for Balanced)' : 'Brightness: Balanced (Click for Vibrant)'}
                >
                  <Sun
                    size={14}
                    className={
                      brightnessMode === 'vibrant'
                        ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)] animate-pulse'
                        : 'text-slate-400'
                    }
                  />
                </button>
              </div>

              {/* Destination Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                {BACKDROP_DESTINATIONS.map((dest, idx) => {
                  const isSelected = idx === currentIndex;
                  return (
                    <button
                      type="button"
                      key={dest.id}
                      onClick={() => handleSelectIndex(idx)}
                      className={`flex items-center gap-2 px-3 py-2 sm:py-1.5 rounded-xl text-xs transition-all whitespace-nowrap cursor-pointer flex-shrink-0 border ${
                        isSelected
                          ? 'bg-white/15 border-emerald-400/70 text-white shadow-lg shadow-emerald-500/10'
                          : 'border-transparent text-slate-300 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0 transition-transform"
                        style={{
                          backgroundColor: dest.themeColor,
                          transform: isSelected ? 'scale(1.4)' : 'scale(1)',
                        }}
                      />
                      <span className="font-medium text-[11px]">{dest.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Add active backdrop destination */}
              <div className="pl-1 border-l border-white/10 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  aria-label={`Add ${activeDest.name} to trip`}
                  title={`Add ${activeDest.name} to trip`}
                  className="h-9 sm:h-8 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-semibold border border-emerald-400/30 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus size={12} aria-hidden="true" />
                  <span className="hidden sm:inline">Add Scene</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
