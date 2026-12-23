'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTripContext } from '@/context/TripContext';
import {
  Plus, Trash2, ChevronUp, ChevronDown,
  MapPin, Globe, Sparkles, ArrowRight, Palmtree, Compass, LocateFixed, X
} from 'lucide-react';
import {
  getCoordinates,
  detectCountryForCity,
  POPULAR_DESTINATIONS,
  searchCountries,
  searchDestinations,
  estimateTravelDuration,
  findNearestKnownDestination,
} from '@/lib/geocoding';
import { Coordinates } from '@/types';
import PredictiveInput from '@/components/PredictiveInput';

const ORIGIN_STORAGE_KEY = 'tripbutler_user_origin_v1';

interface UserOriginState {
  label: string;
  coordinates: Coordinates;
  source: 'gps' | 'ip' | 'manual';
}

export default function SetupForm() {
  const {
    tripName, setTripName, startDate, setStartDate,
    destinations, addDestination, removeDestination,
    updateDestination, moveDestination, generateTrip,
    loadSample, loadPhilippinesSample, totalDays, showSetup,
  } = useTripContext();

  const [userOrigin, setUserOrigin] = useState<UserOriginState | null>(null);
  const [locating, setLocating] = useState(false);
  const [originPickerOpen, setOriginPickerOpen] = useState(false);
  const [originQuery, setOriginQuery] = useState('');
  const originPickerRef = useRef<HTMLDivElement>(null);

  const fetchIpOrigin = useCallback(async (): Promise<UserOriginState | null> => {
    try {
      const res = await fetch('/api/locate', { cache: 'no-store' });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        city?: string;
        country?: string;
        lat?: number;
        lng?: number;
      };
      if (typeof data.lat === 'number' && typeof data.lng === 'number') {
        const label = data.city
          ? data.country
            ? `${data.city}, ${data.country}`
            : data.city
          : 'Your Location';
        return {
          label,
          coordinates: { lat: data.lat, lng: data.lng },
          source: 'ip',
        };
      }
    } catch {
      // Ignore network failure
    }
    return null;
  }, []);

  const detectCurrentLocation = useCallback(
    (preferGps = true) => {
      setLocating(true);

      const fallbackToIp = async () => {
        const ipOrigin = await fetchIpOrigin();
        if (ipOrigin) {
          setUserOrigin(ipOrigin);
        }
        setLocating(false);
      };

      if (!preferGps || typeof navigator === 'undefined' || !navigator.geolocation) {
        void fallbackToIp();
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords: Coordinates = {
            lat: +pos.coords.latitude.toFixed(4),
            lng: +pos.coords.longitude.toFixed(4),
          };
          const nearest = findNearestKnownDestination(coords, 120);
          const label = nearest
            ? nearest.country
              ? `${nearest.name}, ${nearest.country}`
              : nearest.name
            : 'Your Location';
          setUserOrigin({
            label,
            coordinates: coords,
            source: 'gps',
          });
          setLocating(false);
        },
        () => {
          // If GPS is unavailable or denied, fall back to accurate IP geolocation
          void fallbackToIp();
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
      );
    },
    [fetchIpOrigin]
  );

  // Close origin picker when clicking outside
  useEffect(() => {
    if (!originPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (originPickerRef.current && !originPickerRef.current.contains(e.target as Node)) {
        setOriginPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [originPickerOpen]);

  // On mount: load user's saved manual origin if set; otherwise detect via GPS -> IP geolocation
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ORIGIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserOriginState;
        if (parsed?.label && parsed?.coordinates) {
          queueMicrotask(() => setUserOrigin(parsed));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    const runInitialDetect = async () => {
      // Start IP geolocation immediately so desktop users get accurate city quickly
      const ipPromise = fetchIpOrigin();

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (cancelled) return;
            const coords: Coordinates = {
              lat: +pos.coords.latitude.toFixed(4),
              lng: +pos.coords.longitude.toFixed(4),
            };
            const nearest = findNearestKnownDestination(coords, 120);
            const label = nearest
              ? nearest.country
                ? `${nearest.name}, ${nearest.country}`
                : nearest.name
              : 'Your Location';
            setUserOrigin({ label, coordinates: coords, source: 'gps' });
          },
          async () => {
            const ipOrigin = await ipPromise;
            if (!cancelled && ipOrigin) {
              setUserOrigin((prev) => prev ?? ipOrigin);
            }
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
        );
      }

      const ipOrigin = await ipPromise;
      if (!cancelled && ipOrigin) {
        setUserOrigin((prev) => prev ?? ipOrigin);
      }
    };

    void runInitialDetect();
    return () => {
      cancelled = true;
    };
  }, [fetchIpOrigin]);

  const handleSelectManualOrigin = (placeName: string, country?: string) => {
    const coords = getCoordinates(placeName, country);
    const label = country ? `${placeName}, ${country}` : placeName;
    const nextOrigin: UserOriginState = { label, coordinates: coords, source: 'manual' };
    setUserOrigin(nextOrigin);
    setOriginQuery('');
    setOriginPickerOpen(false);
    try {
      window.localStorage.setItem(ORIGIN_STORAGE_KEY, JSON.stringify(nextOrigin));
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetToAutoLocation = () => {
    try {
      window.localStorage.removeItem(ORIGIN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setOriginPickerOpen(false);
    detectCurrentLocation(true);
  };

  if (!showSetup) return null;

  const validDestinationsCount = destinations.filter(d => d.name.trim() !== '').length;
  const canGenerate = validDestinationsCount >= 2;

  const getOriginForIndex = (index: number): { label: string; coordinates: Coordinates } | null => {
    if (index === 0) {
      return userOrigin ? { label: userOrigin.label, coordinates: userOrigin.coordinates } : null;
    }
    const prev = destinations[index - 1];
    if (prev && prev.name.trim()) {
      const prevCoords = prev.coordinates || getCoordinates(prev.name, prev.country);
      return { label: prev.name, coordinates: prevCoords };
    }
    return userOrigin ? { label: userOrigin.label, coordinates: userOrigin.coordinates } : null;
  };

  const computeEstimatedDuration = (
    index: number,
    targetCoords: Coordinates,
    mode: 'flight' | 'drive' | 'train' | 'ferry'
  ): string | undefined => {
    const origin = getOriginForIndex(index);
    if (!origin) return undefined;
    return `~${estimateTravelDuration(origin.coordinates, targetCoords, mode).duration}`;
  };

  const handleNameChange = (id: string, name: string, currentCountry: string) => {
    const coords = getCoordinates(name, currentCountry);
    updateDestination(id, { name, coordinates: coords });
  };

  const handleCountryChange = (id: string, country: string, currentName: string) => {
    const index = destinations.findIndex((d) => d.id === id);
    const coords = getCoordinates(currentName, country);
    const dest = destinations[index];
    const est =
      currentName.trim() && dest
        ? computeEstimatedDuration(index, coords, dest.travelMode)
        : undefined;
    updateDestination(id, {
      country,
      coordinates: coords,
      ...(est ? { flightDuration: est } : {}),
    });
  };

  const handleSelectDestinationSuggestion = (
    id: string,
    selectedName: string,
    selectedCountry?: string
  ) => {
    const index = destinations.findIndex((d) => d.id === id);
    const dest = destinations[index];
    const resolvedCountry = selectedCountry || detectCountryForCity(selectedName) || '';
    const coords = getCoordinates(selectedName, resolvedCountry);
    const est = dest
      ? computeEstimatedDuration(index, coords, dest.travelMode)
      : undefined;
    updateDestination(id, {
      name: selectedName,
      country: resolvedCountry,
      coordinates: coords,
      ...(est ? { flightDuration: est } : {}),
    });
  };

  const handleTravelModeChange = (
    id: string,
    index: number,
    mode: 'flight' | 'drive' | 'train' | 'ferry'
  ) => {
    const dest = destinations[index];
    if (!dest) return;
    const coords = dest.coordinates || getCoordinates(dest.name, dest.country);
    const est = dest.name.trim()
      ? computeEstimatedDuration(index, coords, mode)
      : undefined;
    updateDestination(id, {
      travelMode: mode,
      ...(est ? { flightDuration: est } : {}),
    });
  };

  const handleQuickAdd = (place: { name: string; country: string }) => {
    const coords = getCoordinates(place.name, place.country);
    // Find first empty destination or add new populated row atomically
    const emptyIdx = destinations.findIndex(d => !d.name.trim());
    if (emptyIdx !== -1) {
      const emptyDest = destinations[emptyIdx];
      const est = computeEstimatedDuration(emptyIdx, coords, emptyDest.travelMode);
      updateDestination(emptyDest.id, {
        name: place.name,
        country: place.country,
        coordinates: coords,
        ...(est ? { flightDuration: est } : {}),
      });
    } else {
      const est = computeEstimatedDuration(destinations.length, coords, 'flight');
      addDestination({
        name: place.name,
        country: place.country,
        coordinates: coords,
        ...(est ? { flightDuration: est } : {}),
      });
    }
  };

  return (
    <div className="w-full max-w-5xl">
        {/* Hero header */}
        <div className="text-center mb-6 sm:mb-8 short:mb-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-medium mb-3 sm:mb-4 backdrop-blur-md">
            <Globe size={14} aria-hidden="true" />
            TheTripButler · Interactive 3D Journey
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2.5 sm:mb-3 tracking-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] short:text-2xl">
            TheTripButler
          </h1>
          <p className="text-slate-100 text-sm sm:text-base max-w-lg mx-auto drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)] font-medium short:text-xs">
            Plan your journey with interactive 3D orbital exploration, street-level satellite views, and curated hotel recommendations.
          </p>
        </div>

        {/* Form card */}
        <div className="glass-strong rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 glow-accent shadow-2xl border border-border">
          {/* Trip details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-5 sm:mb-6">
            <div>
              <label htmlFor="trip-name-input" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Trip Name
              </label>
              <input
                id="trip-name-input"
                type="text"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface border border-border text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors text-sm"
                placeholder="My Epic Adventure"
              />
            </div>
            <div>
              <label htmlFor="start-date-input" className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                id="start-date-input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors text-sm"
              />
            </div>
          </div>

          {/* Destinations */}
          <div className="mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-text-primary">
                  Destinations
                  {destinations.length > 0 && (
                    <span className="ml-2 text-text-tertiary font-normal">
                      ({destinations.length} {destinations.length === 1 ? 'stop' : 'stops'} · {totalDays} days)
                    </span>
                  )}
                </h2>
                <div ref={originPickerRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setOriginPickerOpen((open) => !open)}
                    title="Change or re-detect your starting location for Stop 1 travel time"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface hover:bg-surface-hover border border-border-subtle text-[11px] text-text-secondary hover:text-accent transition-colors cursor-pointer"
                  >
                    <LocateFixed size={12} className={locating ? 'animate-spin text-accent' : 'text-accent'} aria-hidden="true" />
                    <span>
                      {locating
                        ? 'Locating...'
                        : userOrigin
                          ? `From: ${userOrigin.label}`
                          : 'Set Starting Location'}
                    </span>
                  </button>

                  {originPickerOpen && (
                    <div className="absolute left-0 mt-1.5 w-72 glass-strong rounded-xl border border-border shadow-2xl p-3 z-50 animate-fade-in">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
                          Starting Location
                        </span>
                        <button
                          type="button"
                          onClick={() => setOriginPickerOpen(false)}
                          aria-label="Close starting location picker"
                          className="w-6 h-6 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-surface-hover cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </div>

                      <PredictiveInput
                        ariaLabel="Set starting city"
                        value={originQuery}
                        onChange={setOriginQuery}
                        onSelect={(opt) => handleSelectManualOrigin(opt.value, opt.sublabel)}
                        options={searchDestinations(originQuery, undefined, 6).map((item) => ({
                          value: item.name,
                          label: item.name,
                          sublabel: item.country,
                        }))}
                        iconType="place"
                        placeholder="Type your city (e.g. Manila)..."
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/60 text-xs"
                      />

                      <button
                        type="button"
                        onClick={handleResetToAutoLocation}
                        className="w-full mt-2 min-h-[34px] px-2.5 py-1.5 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <LocateFixed size={13} aria-hidden="true" />
                        <span>Auto-Detect My Location</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={loadPhilippinesSample}
                  className="flex-1 sm:flex-initial min-h-[40px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent/15 border border-accent/40 text-accent text-xs font-semibold hover:bg-accent/25 transition-colors cursor-pointer"
                >
                  <Palmtree size={13} aria-hidden="true" />
                  Philippines Tour (3 stops)
                </button>
                <button
                  type="button"
                  onClick={loadSample}
                  className="flex-1 sm:flex-initial min-h-[40px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent-warm/15 border border-accent-warm/35 text-accent-warm text-xs font-semibold hover:bg-accent-warm/25 transition-colors cursor-pointer"
                >
                  <Compass size={13} aria-hidden="true" />
                  World Tour (10 stops)
                </button>
              </div>
            </div>

            {/* Empty state guidance */}
            {destinations.length === 0 && (
              <div className="p-5 rounded-2xl bg-surface/60 border border-dashed border-border text-center mb-3">
                <p className="text-sm text-text-secondary font-medium mb-1">
                  Start building your route
                </p>
                <p className="text-xs text-text-tertiary">
                  Pick a curated sample tour above, click popular destinations below, or add at least 2 stops manually.
                </p>
              </div>
            )}

            {/* Destination list */}
            <div className="space-y-2.5 max-h-[380px] sm:max-h-[420px] overflow-y-auto overflow-x-hidden pr-1">
              {destinations.map((dest, index) => {
                const coords = dest.coordinates || getCoordinates(dest.name, dest.country);
                const hasValidName = dest.name.trim().length > 0;
                const origin = getOriginForIndex(index);
                const liveEstimate =
                  hasValidName && origin
                    ? estimateTravelDuration(origin.coordinates, coords, dest.travelMode)
                    : null;

                return (
                  <div
                    key={dest.id}
                    className="group p-3 rounded-2xl bg-surface border border-border-subtle hover:border-border transition-colors animate-fade-in-up"
                    style={{ animationDelay: `${index * 40}ms` }}
                  >
                    <div className="flex items-start lg:items-center gap-2.5">
                      {/* Order number */}
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-surface-hover text-text-secondary text-xs font-bold mt-2 lg:mt-0 flex-shrink-0">
                        {index + 1}
                      </span>

                      {/* Inputs — full width with zero horizontal overflow */}
                      <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)_108px_132px_minmax(0,1.1fr)] gap-2 min-w-0">
                        <PredictiveInput
                          ariaLabel={`Destination ${index + 1} city or park`}
                          value={dest.name}
                          onChange={(val) => handleNameChange(dest.id, val, dest.country)}
                          onSelect={(opt) =>
                            handleSelectDestinationSuggestion(dest.id, opt.value, opt.sublabel)
                          }
                          options={searchDestinations(dest.name, dest.country, 8).map((item) => ({
                            value: item.name,
                            label: item.name,
                            sublabel: item.country,
                          }))}
                          iconType="place"
                          placeholder="City, Island, or Park (e.g. Manila)"
                          wrapperClassName="col-span-2 lg:col-span-1"
                          className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 text-sm"
                        />
                        <PredictiveInput
                          ariaLabel={`Destination ${index + 1} country`}
                          value={dest.country}
                          onChange={(val) => handleCountryChange(dest.id, val, dest.name)}
                          onSelect={(opt) => handleCountryChange(dest.id, opt.value, dest.name)}
                          options={searchCountries(dest.country, 8).map((countryName) => ({
                            value: countryName,
                            label: countryName,
                          }))}
                          iconType="country"
                          placeholder="Country"
                          className="w-full min-w-0 min-h-[42px] px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 text-sm"
                        />
                        <div className="flex items-center gap-1.5 min-w-0">
                          <input
                            type="number"
                            aria-label={`Destination ${index + 1} days`}
                            value={dest.days}
                            onChange={(e) => updateDestination(dest.id, { days: Math.max(1, parseInt(e.target.value) || 1) })}
                            min={1}
                            max={30}
                            className="w-full min-w-[54px] min-h-[42px] px-2.5 py-2 rounded-lg bg-background border border-border-subtle text-text-primary focus:outline-none focus:border-accent/50 text-sm text-center"
                          />
                          <span className="text-text-tertiary text-xs whitespace-nowrap flex-shrink-0">days</span>
                        </div>
                        <select
                          aria-label={`Destination ${index + 1} travel mode`}
                          value={dest.travelMode}
                          onChange={(e) =>
                            handleTravelModeChange(
                              dest.id,
                              index,
                              e.target.value as 'flight' | 'drive' | 'train' | 'ferry'
                            )
                          }
                          className="w-full min-w-0 min-h-[42px] px-2.5 py-2 rounded-lg bg-background border border-border-subtle text-text-primary focus:outline-none focus:border-accent/50 text-sm appearance-none cursor-pointer"
                        >
                          <option value="flight">✈️ Flight</option>
                          <option value="drive">🚗 Drive</option>
                          <option value="train">🚂 Train</option>
                          <option value="ferry">⛴️ Ferry</option>
                        </select>
                        <input
                          type="text"
                          aria-label={`Destination ${index + 1} travel duration`}
                          value={dest.flightDuration || (liveEstimate ? `~${liveEstimate.duration}` : '')}
                          onChange={(e) => updateDestination(dest.id, { flightDuration: e.target.value })}
                          placeholder={liveEstimate ? `~${liveEstimate.duration}` : 'Est. travel time'}
                          title={
                            liveEstimate && origin
                              ? `Estimated ${dest.travelMode} from ${origin.label}: ~${liveEstimate.duration} (${liveEstimate.distanceKm.toLocaleString()} km)`
                              : 'Estimated travel duration'
                          }
                          className="col-span-2 lg:col-span-1 w-full min-w-0 min-h-[42px] px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 text-sm"
                        />
                      </div>

                      {/* Touch & keyboard accessible reorder/delete actions */}
                      <div className="flex flex-col lg:flex-row gap-1 opacity-100 lg:opacity-70 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => moveDestination(dest.id, 'up')}
                          disabled={index === 0}
                          aria-label={`Move ${dest.name || `destination ${index + 1}`} up`}
                          title="Move up"
                          className="w-8 h-8 md:w-7 md:h-7 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <ChevronUp size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDestination(dest.id)}
                          aria-label={`Remove ${dest.name || `destination ${index + 1}`}`}
                          title="Remove destination"
                          className="w-8 h-8 md:w-7 md:h-7 flex items-center justify-center rounded-lg text-text-secondary hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDestination(dest.id, 'down')}
                          disabled={index === destinations.length - 1}
                          aria-label={`Move ${dest.name || `destination ${index + 1}`} down`}
                          title="Move down"
                          className="w-8 h-8 md:w-7 md:h-7 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <ChevronDown size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Accurate Geotag & Travel Estimate Badge */}
                    {hasValidName && (
                      <div className="mt-2 ml-8 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-accent font-mono font-medium">
                        <MapPin size={11} className="text-accent flex-shrink-0" />
                        <span>
                          {Math.abs(coords.lat).toFixed(4)}°{coords.lat >= 0 ? 'N' : 'S'},{' '}
                          {Math.abs(coords.lng).toFixed(4)}°{coords.lng >= 0 ? 'E' : 'W'}
                        </span>
                        <span className="text-text-tertiary font-sans truncate">
                          • {dest.country || 'Auto-located'}
                        </span>
                        {liveEstimate && origin && (
                          <span className="text-text-secondary font-sans">
                            • Est. {dest.travelMode} from {origin.label}: <strong className="text-text-primary">~{liveEstimate.duration}</strong> ({liveEstimate.distanceKm.toLocaleString()} km)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add button */}
            <button
              type="button"
              onClick={() => addDestination()}
              className="w-full min-h-[44px] mt-3 p-3 rounded-xl border border-dashed border-border hover:border-accent/50 text-text-secondary hover:text-accent hover:bg-accent/5 transition-colors flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
            >
              <Plus size={16} aria-hidden="true" />
              Add Destination
            </button>
          </div>

          {/* Quick Suggestions Chips */}
          <div className="mt-4 pt-4 border-t border-border-subtle">
            <div className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2.5">
              Popular Destinations (Tap to add)
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_DESTINATIONS.slice(0, 10).map((place) => (
                <button
                  type="button"
                  key={place.name}
                  onClick={() => handleQuickAdd(place)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-surface-hover hover:bg-accent/15 border border-border-subtle hover:border-accent/40 text-xs text-text-secondary hover:text-accent transition-colors cursor-pointer"
                >
                  + {place.name}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button & readiness hint */}
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <p className="text-xs text-text-tertiary">
              {canGenerate
                ? `Ready to map ${validDestinationsCount} destinations across ${totalDays} days.`
                : `Add ${2 - validDestinationsCount} more ${2 - validDestinationsCount === 1 ? 'destination' : 'destinations'} to enable 3D Journey.`}
            </p>
            <button
              type="button"
              onClick={generateTrip}
              disabled={!canGenerate}
              className={`min-h-[48px] flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                canGenerate
                  ? 'bg-gradient-to-r from-accent to-accent-hover text-on-accent glow-accent hover:shadow-lg hover:shadow-accent/30 active:scale-[0.98] cursor-pointer'
                  : 'bg-surface-hover text-text-tertiary cursor-not-allowed opacity-75 border border-border'
              }`}
            >
              <Sparkles size={16} aria-hidden="true" />
              Generate 3D Journey
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
  );
}
