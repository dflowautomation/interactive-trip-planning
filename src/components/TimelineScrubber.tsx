'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useTripContext } from '@/context/TripContext';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function TimelineScrubber() {
  const {
    legs, currentDay, setCurrentDay, totalDays,
    isPlaying, setIsPlaying, setActiveLegId, resetTrip,
  } = useTripContext();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-play logic
  useEffect(() => {
    if (isPlaying && totalDays > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentDay((prev: number) => {
          const next = prev + 1;
          if (next > totalDays) {
            setIsPlaying(false);
            return totalDays;
          }
          return next;
        });
      }, 1200);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, totalDays, setCurrentDay, setIsPlaying]);

  // Update active leg when current day changes
  useEffect(() => {
    const activeLeg = legs.find(l => currentDay >= l.startDay && currentDay <= l.endDay);
    if (activeLeg) {
      setActiveLegId(activeLeg.id);
    }
  }, [currentDay, legs, setActiveLegId]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentDay(parseInt(e.target.value));
    setIsPlaying(false);
  }, [setCurrentDay, setIsPlaying]);

  const skipToPrev = useCallback(() => {
    const currentLeg = legs.find(l => currentDay >= l.startDay && currentDay <= l.endDay);
    if (!currentLeg) return;
    const idx = legs.indexOf(currentLeg);
    if (currentDay > currentLeg.startDay) {
      setCurrentDay(currentLeg.startDay);
    } else if (idx > 0) {
      setCurrentDay(legs[idx - 1].startDay);
    }
    setIsPlaying(false);
  }, [currentDay, legs, setCurrentDay, setIsPlaying]);

  const skipToNext = useCallback(() => {
    const currentLeg = legs.find(l => currentDay >= l.startDay && currentDay <= l.endDay);
    if (!currentLeg) return;
    const idx = legs.indexOf(currentLeg);
    if (idx < legs.length - 1) {
      setCurrentDay(legs[idx + 1].startDay);
    }
    setIsPlaying(false);
  }, [currentDay, legs, setCurrentDay, setIsPlaying]);

  if (legs.length === 0) return null;

  const activeLeg = legs.find(l => currentDay >= l.startDay && currentDay <= l.endDay);

  // Calculate leg segments for the progress bar
  const legSegments = legs.map(leg => ({
    id: leg.id,
    name: leg.destination.name,
    startDay: leg.startDay,
    endDay: leg.endDay,
    width: ((leg.endDay - leg.startDay + 1) / totalDays) * 100,
    isActive: currentDay >= leg.startDay && currentDay <= leg.endDay,
  }));

  const progressPercent = ((currentDay - 1) / Math.max(totalDays - 1, 1)) * 100;

  return (
    <div className="glass-strong rounded-2xl p-2.5 sm:p-4 mx-2 sm:mx-4 mb-2 sm:mb-4 short:p-2 short:mx-2 short:mb-1.5 border border-border shadow-2xl">
      {/* Segmented progress bar (hidden on ultra-short mobile landscape to preserve 3D viewport) */}
      <div className="relative h-6 sm:h-8 mb-2 sm:mb-3 flex gap-0.5 rounded-lg overflow-hidden short:hidden">
        {legSegments.map((seg) => {
          const segDays = seg.endDay - seg.startDay + 1;
          const fillPercent = seg.isActive
            ? ((currentDay - seg.startDay) / segDays) * 100
            : 0;

          return (
            <button
              type="button"
              key={seg.id}
              title={`${seg.name} (Days ${seg.startDay}–${seg.endDay})`}
              aria-label={`Jump to ${seg.name}, Day ${seg.startDay} to ${seg.endDay}`}
              className={`relative h-full transition-all duration-300 group cursor-pointer ${
                seg.isActive
                  ? 'bg-accent/30 ring-1 ring-accent/60'
                  : 'bg-surface hover:bg-surface-hover'
              }`}
              style={{ width: `${seg.width}%` }}
              onClick={() => {
                setCurrentDay(seg.startDay);
                setActiveLegId(seg.id);
                setIsPlaying(false);
              }}
            >
              <span className={`absolute inset-0 flex items-center justify-center text-[10px] font-medium truncate px-1 ${
                seg.isActive ? 'text-accent font-semibold' : 'text-text-tertiary group-hover:text-text-secondary'
              }`}>
                {seg.name}
              </span>
              {/* Fill progress within active segment */}
              {seg.isActive && (
                <div
                  className="absolute inset-y-0 left-0 bg-accent/20 transition-all duration-300"
                  style={{ width: `${fillPercent}%` }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Slider */}
      <div className="relative mb-2 sm:mb-3 short:mb-1.5">
        <div
          className="absolute inset-y-0 left-0 flex items-center pointer-events-none"
          style={{ width: `${progressPercent}%` }}
        >
          <div className="w-full h-1 bg-gradient-to-r from-accent to-accent-warm rounded-full" />
        </div>
        <input
          type="range"
          min={1}
          max={totalDays}
          value={currentDay}
          onChange={handleSliderChange}
          aria-label="Trip day timeline"
          className="w-full relative z-10 h-6 sm:h-5"
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={skipToPrev}
            aria-label="Previous destination"
            className="min-w-[44px] min-h-[44px] short:min-w-[36px] short:min-h-[36px] flex items-center justify-center rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
            title="Previous destination"
          >
            <SkipBack size={16} />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause journey playback' : 'Play journey playback'}
            className={`min-w-[44px] min-h-[44px] short:min-w-[36px] short:min-h-[36px] flex items-center justify-center rounded-xl transition-all cursor-pointer ${
              isPlaying
                ? 'bg-accent text-on-accent glow-accent'
                : 'bg-surface hover:bg-surface-hover text-text-primary border border-border-subtle'
            }`}
            title={isPlaying ? 'Pause' : 'Play journey'}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={skipToNext}
            aria-label="Next destination"
            className="min-w-[44px] min-h-[44px] short:min-w-[36px] short:min-h-[36px] flex items-center justify-center rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
            title="Next destination"
          >
            <SkipForward size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2 min-w-0 text-xs">
          <span className="text-text-primary font-semibold truncate">
            {activeLeg?.destination.name || '—'}
          </span>
          <span className="text-text-tertiary flex-shrink-0 font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-border-subtle">
            Day {currentDay}/{totalDays}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={resetTrip}
            aria-label="Edit trip destinations"
            className="min-w-[44px] min-h-[44px] short:min-w-[36px] short:min-h-[36px] flex items-center justify-center rounded-xl text-text-secondary hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
            title="Edit or reset trip"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
