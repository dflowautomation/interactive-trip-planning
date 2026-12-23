'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { TripLeg, DestinationInput, PanelState } from '@/types';
import { generateItinerary, SAMPLE_DESTINATIONS, PHILIPPINES_SAMPLE, generateId } from '@/lib/tripData';

export function makeActivityKey(legId: string, dayNumber: number, activityIndex: number): string {
  return `${legId}:${dayNumber}:${activityIndex}`;
}

interface TripContextType {
  // Trip state
  tripName: string;
  setTripName: (name: string) => void;
  startDate: string;
  setStartDate: (date: string) => void;
  destinations: DestinationInput[];
  setDestinations: (dests: DestinationInput[]) => void;
  legs: TripLeg[];
  totalDays: number;

  // Curated / picked schedule state
  pickedActivityKeys: string[];
  togglePickedActivity: (key: string) => void;
  isActivityPicked: (key: string) => boolean;
  selectAllActivities: () => void;
  clearPickedActivities: () => void;

  // UI state
  currentDay: number;
  setCurrentDay: (day: number | ((prev: number) => number)) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  activeLegId: string | null;
  setActiveLegId: (id: string | null) => void;
  panelState: PanelState;
  setPanelState: (state: PanelState) => void;
  showSetup: boolean;
  setShowSetup: (show: boolean) => void;
  isCityView: boolean;
  setIsCityView: (val: boolean) => void;

  // Actions
  addDestination: (initial?: Partial<DestinationInput>) => void;
  removeDestination: (id: string) => void;
  updateDestination: (id: string, updates: Partial<DestinationInput>) => void;
  moveDestination: (id: string, direction: 'up' | 'down') => void;
  generateTrip: () => void;
  loadSample: () => void;
  loadPhilippinesSample: () => void;
  resetTrip: () => void;
}

const TripContext = createContext<TripContextType | null>(null);

export function useTripContext() {
  const context = useContext(TripContext);
  if (!context) throw new Error('useTripContext must be used within TripProvider');
  return context;
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [tripName, setTripName] = useState('My World Adventure');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14); // 2 weeks from now
    return d.toISOString().split('T')[0];
  });
  const [destinations, setDestinations] = useState<DestinationInput[]>([]);
  const [legs, setLegs] = useState<TripLeg[]>([]);
  const [pickedActivityKeys, setPickedActivityKeys] = useState<string[]>([]);
  const [currentDay, setCurrentDay] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLegId, setActiveLegId] = useState<string | null>(null);
  const [panelState, setPanelState] = useState<PanelState>('expanded');
  const [showSetup, setShowSetup] = useState(true);
  const [isCityView, setIsCityView] = useState(false);

  const totalDays = destinations.reduce((sum, d) => sum + d.days, 0);

  const togglePickedActivity = useCallback((key: string) => {
    setPickedActivityKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  }, []);

  const isActivityPicked = useCallback((key: string) => {
    return pickedActivityKeys.includes(key);
  }, [pickedActivityKeys]);

  const selectAllActivities = useCallback(() => {
    const allKeys: string[] = [];
    for (const leg of legs) {
      for (const day of leg.days) {
        day.activities.forEach((_, idx) => {
          allKeys.push(makeActivityKey(leg.id, day.dayNumber, idx));
        });
      }
    }
    setPickedActivityKeys(allKeys);
  }, [legs]);

  const clearPickedActivities = useCallback(() => {
    setPickedActivityKeys([]);
  }, []);

  const addDestination = useCallback((initial?: Partial<DestinationInput>) => {
    setDestinations(prev => [...prev, {
      id: generateId(),
      name: initial?.name ?? '',
      country: initial?.country ?? '',
      days: initial?.days ?? 3,
      travelMode: initial?.travelMode ?? 'flight',
      flightDuration: initial?.flightDuration ?? '',
      coordinates: initial?.coordinates,
      notes: initial?.notes,
    }]);
  }, []);

  const removeDestination = useCallback((id: string) => {
    setDestinations(prev => prev.filter(d => d.id !== id));
  }, []);

  const updateDestination = useCallback((id: string, updates: Partial<DestinationInput>) => {
    setDestinations(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
  }, []);

  const moveDestination = useCallback((id: string, direction: 'up' | 'down') => {
    setDestinations(prev => {
      const idx = prev.findIndex(d => d.id === id);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;
      const newArr = [...prev];
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      [newArr[idx], newArr[swapIdx]] = [newArr[swapIdx], newArr[idx]];
      return newArr;
    });
  }, []);

  const generateTrip = useCallback(() => {
    const validDests = destinations.filter(d => d.name.trim() !== '');
    if (validDests.length === 0) return;
    const generated = generateItinerary(validDests, startDate, tripName);
    setLegs(generated);
    setPickedActivityKeys([]);
    setCurrentDay(1);
    setActiveLegId(generated[0]?.id || null);
    // Keep itinerary collapsed on small screens so the 3D globe takes center stage first
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setPanelState('collapsed');
    } else {
      setPanelState('expanded');
    }
    // Defer the view switch to the next tick so the Canvas doesn't
    // mount while React is still in the middle of a render pass.
    requestAnimationFrame(() => {
      setShowSetup(false);
    });
    setIsPlaying(false);
  }, [destinations, startDate, tripName]);

  const loadSample = useCallback(() => {
    setDestinations(SAMPLE_DESTINATIONS);
    setTripName('30-Day World Explorer');
  }, []);

  const loadPhilippinesSample = useCallback(() => {
    setDestinations(PHILIPPINES_SAMPLE);
    setTripName('Philippine Island Hopping');
  }, []);

  const resetTrip = useCallback(() => {
    // First hide the 3D view before clearing data to prevent
    // removeChild errors from Canvas tearing down mid-render
    setShowSetup(true);
    setIsPlaying(false);
    setIsCityView(false);
    // Defer data cleanup so the Canvas unmounts cleanly first
    requestAnimationFrame(() => {
      setLegs([]);
      setPickedActivityKeys([]);
      setCurrentDay(1);
      setActiveLegId(null);
    });
  }, []);

  return (
    <TripContext.Provider value={{
      tripName, setTripName,
      startDate, setStartDate,
      destinations, setDestinations,
      legs, totalDays,
      pickedActivityKeys, togglePickedActivity, isActivityPicked,
      selectAllActivities, clearPickedActivities,
      currentDay, setCurrentDay,
      isPlaying, setIsPlaying,
      activeLegId, setActiveLegId,
      panelState, setPanelState,
      showSetup, setShowSetup,
      isCityView, setIsCityView,
      addDestination, removeDestination, updateDestination,
      moveDestination, generateTrip, loadSample, loadPhilippinesSample, resetTrip,
    }}>
      {children}
    </TripContext.Provider>
  );
}
