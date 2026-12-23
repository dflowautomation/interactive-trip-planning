'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { useTripContext } from '@/context/TripContext';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';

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

  // Pre-build a map from leg id to leg for O(1) lookups in render
  const legsById = new Map(legs.map(l => [l.id, l]));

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
    <div className="glass-strong rounded-2xl p-4 mx-4 mb-4">
      {/* Segmented progress bar */}
      <div className="relative h-8 mb-3 flex gap-0.5 rounded-lg overflow-hidden">
        {legSegments.map((seg) => {
          const segDays = seg.endDay - seg.startDay + 1;
          const fillPercent = seg.isActive
            ? ((currentDay - seg.startDay) / segDays) * 100
            : 0;

          return (
            <button
              key={seg.id}
              className={`relative h-full transition-all duration-300 group ${
                seg.isActive
                  ? 'bg-accent/30 ring-1 ring-accent/50'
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
                seg.isActive ? 'text-accent' : 'text-text-tertiary group-hover:text-text-secondary'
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
      <div className="relative mb-3">
        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none"
          style={{ width: `${progressPercent}%` }}>
          <div className="w-full h-1 bg-gradient-to-r from-accent to-accent-warm rounded-full" />
        </div>
        <input
          type="range"
          min={1}
          max={totalDays}
          value={currentDay}
          onChange={handleSliderChange}
          className="w-full relative z-10"
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={skipToPrev}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
            title="Previous destination"
          >
            <SkipBack size={16} />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2.5 rounded-xl transition-all ${
              isPlaying
                ? 'bg-accent text-background glow-accent'
                : 'bg-surface hover:bg-surface-hover text-text-primary'
            }`}
            title={isPlaying ? 'Pause' : 'Play journey'}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
          </button>
          <button
            onClick={skipToNext}
            className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
            title="Next destination"
          >
            <SkipForward size={16} />
          </button>
        </div>

        <div className="text-xs text-text-tertiary">
          {legs.find(l => currentDay >= l.startDay && currentDay <= l.endDay)?.destination.name || '—'}
        </div>

        <button
          onClick={resetTrip}
          className="p-2 rounded-lg text-text-tertiary hover:text-danger hover:bg-surface-hover transition-colors"
          title="Reset trip"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}
