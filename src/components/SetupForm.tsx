'use client';

import React from 'react';
import { useTripContext } from '@/context/TripContext';
import {
  Plus, Trash2, ChevronUp, ChevronDown,
  MapPin, Globe, Sparkles, ArrowRight, Palmtree, Compass
} from 'lucide-react';
import { getCoordinates, detectCountryForCity, POPULAR_DESTINATIONS } from '@/lib/geocoding';

export default function SetupForm() {
  const {
    tripName, setTripName, startDate, setStartDate,
    destinations, addDestination, removeDestination,
    updateDestination, moveDestination, generateTrip,
    loadSample, loadPhilippinesSample, totalDays, showSetup,
  } = useTripContext();

  if (!showSetup) return null;

  const canGenerate = destinations.filter(d => d.name.trim() !== '').length >= 2;

  const handleNameChange = (id: string, name: string, currentCountry: string) => {
    const detectedCountry = detectCountryForCity(name);
    const country = (!currentCountry.trim() && detectedCountry) ? detectedCountry : currentCountry;
    const coords = getCoordinates(name, country);
    updateDestination(id, { name, country, coordinates: coords });
  };

  const handleCountryChange = (id: string, country: string, currentName: string) => {
    const coords = getCoordinates(currentName, country);
    updateDestination(id, { country, coordinates: coords });
  };

  const handleQuickAdd = (place: { name: string; country: string }) => {
    const coords = getCoordinates(place.name, place.country);
    // Find first empty destination or add new
    const emptyDest = destinations.find(d => !d.name.trim());
    if (emptyDest) {
      updateDestination(emptyDest.id, {
        name: place.name,
        country: place.country,
        coordinates: coords,
      });
    } else {
      addDestination();
      // setTimeout to allow state update or update by creating custom dest
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-10 pb-36">
      <div className="w-full max-w-3xl">
        {/* Hero header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium mb-4">
            <Globe size={14} />
            TheTripButler · Interactive 3D Journey
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-text-primary mb-3 tracking-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)]">
            TheTripButler
          </h1>
          <p className="text-slate-200 text-sm md:text-base max-w-lg mx-auto drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)] font-medium">
            Plan your journey with interactive 3D orbital exploration, street-level satellite views, and curated hotel recommendations.
          </p>
        </div>

        {/* Form card */}
        <div className="glass-strong rounded-3xl p-6 md:p-8 glow-accent">
          {/* Trip details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Trip Name
              </label>
              <input
                type="text"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-colors text-sm"
                placeholder="My Epic Adventure"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border text-text-primary focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-colors text-sm"
              />
            </div>
          </div>

          {/* Destinations */}
          <div className="mb-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-text-primary">
                Destinations
                {destinations.length > 0 && (
                  <span className="ml-2 text-text-tertiary font-normal">
                    ({destinations.length} stops · {totalDays} days)
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={loadPhilippinesSample}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20 transition-colors"
                >
                  <Palmtree size={12} />
                  Philippines Tour (3 stops)
                </button>
                <button
                  onClick={loadSample}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-warm/10 border border-accent-warm/20 text-accent-warm text-xs font-medium hover:bg-accent-warm/20 transition-colors"
                >
                  <Compass size={12} />
                  World Tour (10 stops)
                </button>
              </div>
            </div>

            {/* Destination list */}
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {destinations.map((dest, index) => {
                const coords = dest.coordinates || getCoordinates(dest.name, dest.country);
                const hasValidName = dest.name.trim().length > 0;

                return (
                  <div
                    key={dest.id}
                    className="group p-3 rounded-2xl bg-surface border border-border-subtle hover:border-border transition-colors animate-fade-in-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-2">
                      {/* Order number */}
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-surface-hover text-text-tertiary text-xs font-bold mt-2 flex-shrink-0">
                        {index + 1}
                      </span>

                      {/* Inputs */}
                      <div className="flex-1 grid grid-cols-2 md:grid-cols-[1fr_0.7fr_0.4fr_0.6fr_0.6fr] gap-2">
                        <input
                          type="text"
                          value={dest.name}
                          onChange={(e) => handleNameChange(dest.id, e.target.value, dest.country)}
                          placeholder="City, Island, or Park (e.g. Manila, Cebu, Boracay)"
                          className="col-span-2 md:col-span-1 px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/40 text-sm"
                        />
                        <input
                          type="text"
                          value={dest.country}
                          onChange={(e) => handleCountryChange(dest.id, e.target.value, dest.name)}
                          placeholder="Country (e.g. Philippines)"
                          className="px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/40 text-sm"
                        />
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={dest.days}
                            onChange={(e) => updateDestination(dest.id, { days: Math.max(1, parseInt(e.target.value) || 1) })}
                            min={1}
                            max={30}
                            className="w-full px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary focus:outline-none focus:border-accent/40 text-sm"
                          />
                          <span className="text-text-tertiary text-[10px] whitespace-nowrap">days</span>
                        </div>
                        <select
                          value={dest.travelMode}
                          onChange={(e) => updateDestination(dest.id, { travelMode: e.target.value as 'flight' | 'drive' | 'train' | 'ferry' })}
                          className="px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary focus:outline-none focus:border-accent/40 text-sm appearance-none cursor-pointer"
                        >
                          <option value="flight">✈️ Flight</option>
                          <option value="drive">🚗 Drive</option>
                          <option value="train">🚂 Train</option>
                          <option value="ferry">⛴️ Ferry</option>
                        </select>
                        <input
                          type="text"
                          value={dest.flightDuration || ''}
                          onChange={(e) => updateDestination(dest.id, { flightDuration: e.target.value })}
                          placeholder="Duration (e.g. 1h 15m)"
                          className="px-3 py-2 rounded-lg bg-background border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent/40 text-sm"
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => moveDestination(dest.id, 'up')}
                          disabled={index === 0}
                          className="p-1 rounded text-text-tertiary hover:text-text-primary disabled:opacity-30 transition-colors"
                        >
                          <ChevronUp size={12} />
                        </button>
                        <button
                          onClick={() => removeDestination(dest.id)}
                          className="p-1 rounded text-text-tertiary hover:text-danger transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                        <button
                          onClick={() => moveDestination(dest.id, 'down')}
                          disabled={index === destinations.length - 1}
                          className="p-1 rounded text-text-tertiary hover:text-text-primary disabled:opacity-30 transition-colors"
                        >
                          <ChevronDown size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Accurate Geotag Verification Badge */}
                    {hasValidName && (
                      <div className="mt-2 ml-8 flex items-center gap-2 text-[11px] text-emerald-400/90 font-mono">
                        <MapPin size={11} className="text-emerald-400" />
                        <span>
                          {Math.abs(coords.lat).toFixed(4)}°{coords.lat >= 0 ? 'N' : 'S'},{' '}
                          {Math.abs(coords.lng).toFixed(4)}°{coords.lng >= 0 ? 'E' : 'W'}
                        </span>
                        <span className="text-text-tertiary font-sans">
                          • {dest.country || 'Auto-located'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add button */}
            <button
              onClick={addDestination}
              className="w-full mt-3 p-3 rounded-xl border border-dashed border-border hover:border-accent/40 text-text-tertiary hover:text-accent transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <Plus size={16} />
              Add Destination
            </button>
          </div>

          {/* Quick Suggestions Chips */}
          <div className="mt-4 pt-4 border-t border-border-subtle">
            <div className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider mb-2">
              Popular Destinations (Click to autofill)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_DESTINATIONS.slice(0, 10).map((place) => (
                <button
                  key={place.name}
                  onClick={() => handleQuickAdd(place)}
                  className="px-2.5 py-1 rounded-lg bg-surface-hover hover:bg-accent/10 border border-border-subtle hover:border-accent/30 text-xs text-text-secondary hover:text-accent transition-colors"
                >
                  {place.name}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <div className="mt-8 flex items-center justify-end gap-3">
            <button
              onClick={generateTrip}
              disabled={!canGenerate}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                canGenerate
                  ? 'bg-gradient-to-r from-accent to-accent-hover text-surface-dark glow-accent hover:shadow-lg hover:shadow-accent/25 active:scale-98 cursor-pointer'
                  : 'bg-surface-hover text-text-tertiary cursor-not-allowed opacity-50'
              }`}
            >
              <Sparkles size={16} />
              Generate 3D Journey
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
