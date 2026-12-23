'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import type * as LeafletNS from 'leaflet';
import { TripLeg } from '@/types';
import {
  ZoomIn, ZoomOut, MapPin, Layers, ArrowLeft, Navigation, ExternalLink,
  Search, User
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface LandmarkPoi {
  id: string;
  lat: number;
  lng: number;
  title: string;
  type?: string;
  category: string;
  icon: string;
  isReference?: boolean;
}

type LeafletContainer = HTMLDivElement & { _leaflet_id?: number };

interface SatelliteCityViewProps {
  leg: TripLeg;
  onExitToOrbit: () => void;
}

export default function SatelliteCityView({ leg, onExitToOrbit }: SatelliteCityViewProps) {
  const mapContainerRef = useRef<LeafletContainer>(null);
  const mapInstanceRef = useRef<LeafletNS.Map | null>(null);

  // Current camera telemetry
  const [currentZoom, setCurrentZoom] = useState<number>(18);
  const isManila = leg.destination.name.toLowerCase().includes('manila');

  // Exact coordinates matching the Google Earth reference image
  const initialLat = isManila ? 14.59292373 : leg.destination.coordinates.lat;
  const initialLng = isManila ? 120.98229652 : leg.destination.coordinates.lng;

  const [centerCoords, setCenterCoords] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });

  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [selectedPoi, setSelectedPoi] = useState<LandmarkPoi | null>(null);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const labelsLayerRef = useRef<LeafletNS.TileLayer | null>(null);

  // In-city search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const handleExit = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onExitToOrbit();
    }, 420);
  }, [isExiting, onExitToOrbit]);

  // POIs: Real-world landmarks inside this city view only (pure city places, no itinerary labels)
  const landmarks = useMemo(() => {
    if (isManila) {
      return [
        {
          id: 'bulwagan',
          lat: 14.59292,
          lng: 120.98230,
          title: 'Bulwagan ng Katarungan',
          type: 'landmark',
          category: 'Hall of Justice',
          icon: '🏛️',
          isReference: true,
        },
        {
          id: 'udm',
          lat: 14.59350,
          lng: 120.98060,
          title: 'Universidad De Manila',
          type: 'landmark',
          category: 'Academic Campus',
          icon: '🎓',
          isReference: true,
        },
        {
          id: 'comelec',
          lat: 14.59325,
          lng: 120.98185,
          title: 'COMELEC Manila Election Unit',
          type: 'landmark',
          category: 'Government Agency',
          icon: '🏛️',
          isReference: true,
        },
        {
          id: 'court',
          lat: 14.59365,
          lng: 120.98250,
          title: 'Metropolitan Trial Court - Manila',
          type: 'landmark',
          category: 'Judicial Court',
          icon: '⚖️',
          isReference: true,
        },
        {
          id: 'maynilad',
          lat: 14.59180,
          lng: 120.98350,
          title: 'Maynilad North Manila',
          type: 'landmark',
          category: 'Public Services',
          icon: '🏢',
          isReference: true,
        },
        {
          id: 'youth_center',
          lat: 14.59425,
          lng: 120.98280,
          title: 'Manila Youth Reception Center',
          type: 'landmark',
          category: 'Civic Facility',
          icon: '🏛️',
          isReference: true,
        },
        {
          id: 'csc',
          lat: 14.59360,
          lng: 120.98365,
          title: 'Civil Service Commission',
          type: 'landmark',
          category: 'Government Office',
          icon: '🏛️',
          isReference: true,
        },
        {
          id: 'city_hall',
          lat: 14.58980,
          lng: 120.98180,
          title: 'Manila City Hall',
          type: 'landmark',
          category: 'Government Headquarters',
          icon: '🏛️',
        },
        {
          id: 'bonifacio',
          lat: 14.59120,
          lng: 120.98050,
          title: 'Bonifacio Shrine & Katipunan Monument',
          type: 'landmark',
          category: 'Historic Monument',
          icon: '⚔️',
        },
        {
          id: 'nat_art',
          lat: 14.58690,
          lng: 120.98120,
          title: 'National Museum of Fine Arts',
          type: 'landmark',
          category: 'National Art Museum',
          icon: '🎨',
        },
        {
          id: 'nat_anthro',
          lat: 14.58550,
          lng: 120.98230,
          title: 'National Museum of Anthropology',
          type: 'landmark',
          category: 'Cultural Heritage Museum',
          icon: '🏺',
        },
        {
          id: 'luneta',
          lat: 14.58310,
          lng: 120.97940,
          title: 'Rizal Park (Luneta)',
          type: 'landmark',
          category: 'National Historical Park',
          icon: '🌳',
        },
        {
          id: 'fort_santiago',
          lat: 14.59420,
          lng: 120.97040,
          title: 'Fort Santiago & Pasig River',
          type: 'landmark',
          category: 'Historic Spanish Citadel',
          icon: '🏰',
        },
        {
          id: 'san_agustin',
          lat: 14.58880,
          lng: 120.97520,
          title: 'San Agustin Church (UNESCO)',
          type: 'landmark',
          category: 'Baroque Heritage Sanctuary',
          icon: '⛪',
        },
        {
          id: 'manila_cathedral',
          lat: 14.59170,
          lng: 120.97340,
          title: 'Minor Basilica of the Immaculate Conception (Manila Cathedral)',
          type: 'landmark',
          category: 'Metropolitan Cathedral',
          icon: '⛪',
        },
        {
          id: 'binondo',
          lat: 14.59950,
          lng: 120.97400,
          title: 'Binondo Chinatown Plaza',
          type: 'landmark',
          category: 'Historic Chinatown District',
          icon: '🥟',
        },
        {
          id: 'escolta',
          lat: 14.59750,
          lng: 120.97850,
          title: 'Escolta Heritage Street',
          type: 'landmark',
          category: 'Classic Financial Avenue',
          icon: '🏙️',
        },
      ];
    }

    if (leg.destination.name.toLowerCase().includes('cebu')) {
      return [
        { id: 'c1', lat: 10.3157, lng: 123.8854, title: 'Cebu Provincial Capitol', category: 'Civic Center', icon: '🏛️' },
        { id: 'c2', lat: 10.2933, lng: 123.9019, title: "Magellan's Cross & Basilica Minore", category: 'Historical Sanctuary', icon: '⛪' },
        { id: 'c3', lat: 10.2925, lng: 123.9058, title: 'Fort San Pedro', category: 'Historic Spanish Fortress', icon: '🏰' },
        { id: 'c4', lat: 10.2990, lng: 123.9030, title: 'Cebu Heritage Monument (Parian)', category: 'Cultural Monument', icon: '🗿' },
        { id: 'c5', lat: 10.3015, lng: 123.9045, title: 'Yap-Sandiego Ancestral House', category: 'Heritage Residence', icon: '🏡' },
        { id: 'c6', lat: 10.3340, lng: 123.8880, title: 'Cebu Taoist Temple', category: 'Cultural Landmark', icon: '🏯' },
      ];
    }

    if (leg.destination.name.toLowerCase().includes('boracay')) {
      return [
        { id: 'b1', lat: 11.9674, lng: 121.9248, title: 'Station 2 Promenade & D\'Mall', category: 'Central Beach Hub', icon: '🏖️' },
        { id: 'b2', lat: 11.9720, lng: 121.9190, title: "Willy's Rock Landmark Grotto", category: 'Coastal Rock Formation', icon: '⛵' },
        { id: 'b3', lat: 11.9600, lng: 121.9300, title: 'Bulabog Beach Lagoon', category: 'Watersports & Windsurfing', icon: '🤿' },
        { id: 'b4', lat: 11.9780, lng: 121.9160, title: 'Station 1 White Sand Stretch', category: 'Powdery White Beach', icon: '🌴' },
        { id: 'b5', lat: 11.9900, lng: 121.9150, title: 'Puka Shell Beach', category: 'Northern Natural Beach', icon: '🐚' },
        { id: 'b6', lat: 11.9750, lng: 121.9320, title: 'Mount Luho Viewpoint', category: 'Island Peak Panoramic View', icon: '⛰️' },
      ];
    }

    // Generic realistic distribution for any other destination
    const baseLat = leg.destination.coordinates.lat;
    const baseLng = leg.destination.coordinates.lng;
    return [
      { id: 'g1', lat: baseLat + 0.0012, lng: baseLng - 0.0011, title: `${leg.destination.name} Civic Plaza`, category: 'City Landmark', icon: '🏛️' },
      { id: 'g2', lat: baseLat - 0.0014, lng: baseLng + 0.0015, title: 'Central Boulevard & Promenade', category: 'Dining & Commerce', icon: '🍽️' },
      { id: 'g3', lat: baseLat + 0.0022, lng: baseLng + 0.0012, title: 'Historic Cultural District', category: 'Heritage Site', icon: '🎨' },
      { id: 'g4', lat: baseLat - 0.0021, lng: baseLng - 0.0018, title: 'Metropolitan Botanical Gardens', category: 'Urban Green Space', icon: '🌳' },
      { id: 'g5', lat: baseLat + 0.0031, lng: baseLng - 0.0025, title: 'Grand Bazaar & Heritage Market', category: 'Local Market', icon: '🛍️' },
      { id: 'g6', lat: baseLat - 0.0008, lng: baseLng + 0.0030, title: 'Cathedral of the Assumption', category: 'Historic Sanctuary', icon: '⛪' },
    ];
  }, [leg, isManila]);

  // Filter places inside current city view only
  const filteredLandmarks = useMemo(() => {
    if (!searchQuery.trim()) {
      return landmarks;
    }
    const q = searchQuery.toLowerCase().trim();
    return landmarks.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [landmarks, searchQuery]);

  // Handle place selection from city search
  const handleSelectSearchedPlace = (place: (typeof landmarks)[0]) => {
    setSearchQuery(place.title);
    setIsSearchOpen(false);
    setSelectedPoi(place);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([place.lat, place.lng], 18, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  };

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Telemetry: Camera altitude in meters matching Google Earth scale (Zoom 18 = ~254 m)
  const altitudeMeters = useMemo(() => {
    // Zoom 18 = 254 m (exact reference from Google Earth)
    const zoomRatios: Record<number, number> = {
      13: 8100,
      14: 4050,
      15: 2025,
      16: 1015,
      17: 508,
      18: 254,
      19: 127,
    };
    return zoomRatios[currentZoom] || Math.round(254 * Math.pow(2, 18 - currentZoom));
  }, [currentZoom]);

  const scaleMeters = useMemo(() => {
    const scaleRatios: Record<number, string> = {
      13: '1 km',
      14: '500 m',
      15: '250 m',
      16: '150 m',
      17: '80 m',
      18: '40 m',
      19: '20 m',
    };
    return scaleRatios[currentZoom] || '40 m';
  }, [currentZoom]);

  // Convert decimal lat/lng to DMS string matching Google Earth telemetry format
  const dmsCoords = useMemo(() => {
    function toDMS(val: number, isLat: boolean) {
      const dir = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
      const abs = Math.abs(val);
      const deg = Math.floor(abs);
      const minFloat = (abs - deg) * 60;
      const min = Math.floor(minFloat);
      const sec = ((minFloat - min) * 60).toFixed(2);
      return `${deg}°${min}'${sec}"${dir}`;
    }
    return `${toDMS(centerCoords.lat, true)} ${toDMS(centerCoords.lng, false)}`;
  }, [centerCoords]);

  const markersGroupRef = useRef<LeafletNS.LayerGroup | null>(null);

  // Helper to render POI markers into a Leaflet LayerGroup
  const renderMarkers = useCallback((L: typeof LeafletNS, group: LeafletNS.LayerGroup, items: LandmarkPoi[]) => {
    if (!group) return;
    group.clearLayers();

    items.forEach((item) => {
      const iconHtml = `
        <div class="google-earth-poi group flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-110">
          <div class="w-5 h-5 rounded-full bg-slate-900/80 border border-white/60 shadow-lg flex items-center justify-center text-[10px] backdrop-blur-sm group-hover:border-sky-400 group-hover:bg-sky-950/90 transition-colors">
            <span>${item.icon}</span>
          </div>
          <div class="poi-label text-[11px] font-medium text-white select-none whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] px-1 rounded hover:bg-black/40 transition-colors">
            ${item.title}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-ge-marker',
        iconSize: [200, 24],
        iconAnchor: [10, 12],
      });

      const marker = L.marker([item.lat, item.lng], { icon: customIcon });
      marker.on('click', () => {
        setSelectedPoi(item);
      });
      group.addLayer(marker);
    });
  }, [setSelectedPoi]);

  // Initialize Leaflet satellite map safely once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let isCancelled = false;

    // Clean up any stale leaflet ID or instance left over from hot-reloads
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch {
        // ignore
      }
      mapInstanceRef.current = null;
    }
    if (container._leaflet_id) {
      delete container._leaflet_id;
    }

    import('leaflet').then((leafletModule) => {
      if (isCancelled || !mapContainerRef.current) return;
      const L = leafletModule.default || leafletModule;

      // Ensure no concurrent initialization
      if (mapInstanceRef.current) return;
      if (mapContainerRef.current._leaflet_id) {
        delete mapContainerRef.current._leaflet_id;
      }

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: 18, // Zoom 18 corresponds to Camera: 254m and Scale: 40m
        maxZoom: 19,
        minZoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      mapInstanceRef.current = map;

      // 1. High-resolution Esri Satellite imagery (sub-meter street level resolution)
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          maxNativeZoom: 19,
          attribution: 'Esri, Maxar, Earthstar Geographics',
        }
      ).addTo(map);

      // 2. Hybrid boundaries and labels layer (toggled via Labels button)
      const labelsLayer = L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          opacity: 0.85,
        }
      ).addTo(map);
      labelsLayerRef.current = labelsLayer;

      // Create dedicated LayerGroup for markers
      const markerGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markerGroup;
      renderMarkers(L, markerGroup, landmarks);

      // Listen for camera position & zoom changes
      map.on('move', () => {
        const center = map.getCenter();
        setCenterCoords({ lat: center.lat, lng: center.lng });
      });

      map.on('zoomend', () => {
        const z = map.getZoom();
        setCurrentZoom(z);
        // If user zooms out past zoom 13, seamlessly return to planetary Orbit view with smooth swoop
        if (z < 13) {
          handleExit();
        }
      });
    });

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
      }
      if (container && container._leaflet_id) {
        delete container._leaflet_id;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Mount map once

  // Update center when destination changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([initialLat, initialLng], 18, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [initialLat, initialLng]);

  // Sync labels layer visibility when showLabels toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = labelsLayerRef.current;
    if (!map || !layer) return;
    if (showLabels) {
      if (!map.hasLayer(layer)) layer.addTo(map);
    } else {
      if (map.hasLayer(layer)) map.removeLayer(layer);
    }
  }, [showLabels]);

  // Update markers when landmarks change without recreating the map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;
    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default || leafletModule;
      if (markersGroupRef.current) {
        renderMarkers(L, markersGroupRef.current, landmarks);
      }
    });
  }, [landmarks, renderMarkers]);

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn(1, { animate: true });
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut(1, { animate: true });
    }
  };

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([initialLat, initialLng], 18, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  };

  return (
    <div
      className={`w-full h-full relative select-none overflow-hidden bg-black font-sans transition-all duration-500 ease-in-out ${
        isExiting ? 'animate-swoop-out pointer-events-none' : 'animate-swoop-in'
      }`}
    >
      {/* Fullscreen Leaflet Satellite Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0 cursor-grab active:cursor-grabbing" />

      {/* Top Left: Navigation & City View Search */}
      <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-20 flex flex-col items-start gap-2 w-[calc(100%-5.25rem)] max-w-[300px] sm:w-80 sm:max-w-none">
        {/* Back to Orbit Globe Button (Exit to Orbit label) */}
        <button
          type="button"
          onClick={handleExit}
          aria-label="Exit to 3D planetary orbit view"
          className="min-h-[44px] short:min-h-[38px] glass-strong rounded-2xl px-3.5 sm:px-4 py-2 border border-border hover:border-accent text-text-primary flex items-center gap-2.5 shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer"
          title="Return to 3D Planetary Orbit"
        >
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-sky-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:-translate-x-0.5 transition-transform">
            <ArrowLeft size={16} />
          </div>
          <div className="text-left">
            <div className="text-[9px] uppercase font-bold tracking-wider text-accent short:hidden">Exit to Orbit</div>
            <div className="text-xs font-bold text-text-primary flex items-center gap-1">
              <span>🌍 Planetary View</span>
            </div>
          </div>
        </button>

        {/* Search Bar - Positioned Just Below Exit to Orbit Label */}
        <div ref={searchContainerRef} className="w-full relative short:hidden">
          <div className="glass-strong rounded-2xl px-3.5 py-2 min-h-[44px] border border-border hover:border-accent/60 focus-within:border-accent shadow-2xl flex items-center gap-2 text-xs transition-all backdrop-blur-xl">
            <Search size={14} className="text-accent flex-shrink-0" aria-hidden="true" />
            <input
              type="text"
              aria-label={`Search places in ${leg.destination.name}`}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder={`Search places in ${leg.destination.name}...`}
              className="w-full bg-transparent text-text-primary placeholder:text-text-tertiary focus:outline-none text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                aria-label="Clear city search"
                className="text-text-tertiary hover:text-text-primary p-1 text-xs transition-colors cursor-pointer"
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Scope indicator: City view only */}
          <div className="flex items-center justify-between px-2.5 py-1 mt-1 rounded-lg glass text-[10px] text-text-secondary">
            <span className="flex items-center gap-1 text-accent font-mono truncate font-semibold">
              <MapPin size={9} className="text-accent flex-shrink-0" />
              <span className="truncate">{leg.destination.name} places</span>
            </span>
            <span className="font-mono text-[9px] text-text-tertiary flex-shrink-0 ml-2">
              {filteredLandmarks.length} in city
            </span>
          </div>

          {/* Search Results Dropdown */}
          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-strong rounded-2xl border border-border shadow-2xl overflow-hidden max-h-56 sm:max-h-64 overflow-y-auto z-40 backdrop-blur-2xl animate-smooth-in">
              <div className="p-2.5 border-b border-border-subtle text-[10px] font-bold uppercase tracking-wider text-text-tertiary flex items-center justify-between">
                <span>Places in {leg.destination.name}</span>
                <span className="text-[9px] text-accent font-semibold">City View Scope</span>
              </div>

              {filteredLandmarks.length === 0 ? (
                <div className="p-3 text-center text-xs text-text-secondary">
                  No places found inside {leg.destination.name} for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="py-1">
                  {filteredLandmarks.map((place) => (
                    <button
                      type="button"
                      key={place.id}
                      onClick={() => handleSelectSearchedPlace(place)}
                      className="w-full min-h-[42px] px-3 py-2 text-left hover:bg-surface-hover flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base flex-shrink-0 group-hover:scale-110 transition-transform">
                          {place.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-text-primary truncate text-xs group-hover:text-accent transition-colors">
                            {place.title}
                          </div>
                          <div className="text-[10px] text-text-tertiary font-mono truncate">
                            {place.category}
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-accent flex-shrink-0 flex items-center gap-0.5 opacity-85 group-hover:opacity-100 font-semibold">
                        <span>Fly to</span>
                        <Navigation size={9} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Right: Google Earth Navigation Dock (horizontal on ultra-short mobile landscape) */}
      <div className="absolute bottom-4 right-3 sm:bottom-10 sm:right-5 short:bottom-2.5 short:right-3 z-20 flex flex-col short:flex-row items-center gap-2 short:gap-1.5">
        {/* Pegman (Street View) */}
        <button
          type="button"
          onClick={() => {
            window.open(
              `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${centerCoords.lat},${centerCoords.lng}`,
              '_blank'
            );
          }}
          aria-label="Open Google Street View at current location"
          className="w-11 h-11 short:w-9 short:h-9 rounded-full glass-strong border border-border hover:border-amber-500 hover:bg-surface-hover flex items-center justify-center text-amber-500 transition-all shadow-xl active:scale-95 group cursor-pointer"
          title="Street View Pegman (Explore Ground View)"
        >
          <User size={18} className="group-hover:scale-110 transition-transform" />
        </button>

        {/* Satellite Hybrid Labels Toggle */}
        <button
          type="button"
          onClick={() => setShowLabels(!showLabels)}
          aria-label={showLabels ? 'Hide map place labels' : 'Show map place labels'}
          aria-pressed={showLabels}
          className={`w-11 h-11 short:w-9 short:h-9 rounded-full glass-strong border flex items-center justify-center font-bold text-[10px] transition-all shadow-xl active:scale-95 cursor-pointer ${
            showLabels
              ? 'border-accent bg-accent/20 text-accent'
              : 'border-border hover:border-accent/60 text-text-secondary hover:text-text-primary hover:bg-surface-hover'
          }`}
          title={showLabels ? 'Hybrid Labels: On (Click for Pure Satellite)' : 'Hybrid Labels: Off (Click to Show Labels)'}
        >
          <Layers size={16} />
        </button>

        {/* Compass Needle (North Facing) */}
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter on destination"
          className="w-11 h-11 short:w-9 short:h-9 rounded-full glass-strong border border-border hover:border-red-500/80 hover:bg-surface-hover flex items-center justify-center text-text-primary transition-all shadow-xl active:scale-95 group cursor-pointer"
          title="Reset to North & Recenter"
        >
          <div className="relative w-5 h-5 flex items-center justify-center">
            <div className="absolute top-0 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[9px] border-b-red-500" />
            <div className="absolute bottom-0 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-t-[9px] border-t-slate-400" />
          </div>
        </button>

        {/* Zoom Controls Dock */}
        <div className="glass-strong rounded-2xl border border-border flex flex-col short:flex-row p-1 shadow-2xl">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in satellite map"
            className="w-9 h-9 short:w-8 short:h-8 rounded-xl flex items-center justify-center text-text-primary hover:bg-surface-hover transition-colors active:scale-95 cursor-pointer"
            title="Zoom In (+)"
          >
            <ZoomIn size={16} />
          </button>
          <div className="h-px short:h-auto short:w-px bg-border-subtle mx-1.5 short:mx-0 short:my-1.5" />
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out satellite map"
            className="w-9 h-9 short:w-8 short:h-8 rounded-xl flex items-center justify-center text-text-primary hover:bg-surface-hover transition-colors active:scale-95 cursor-pointer"
            title="Zoom Out (-)"
          >
            <ZoomOut size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="absolute bottom-4 left-5 z-20 pointer-events-none hidden md:block short:hidden">
        <div className="text-[11px] font-mono text-text-secondary flex items-center gap-3 glass-strong px-4 py-2 rounded-xl border border-border shadow-2xl backdrop-blur-md">
          {/* Scale indicator */}
          <div className="flex items-center gap-2">
            <div className="w-12 h-1 bg-text-primary/80 rounded-sm" />
            <span className="text-accent font-semibold">{scaleMeters}</span>
          </div>
          <span>•</span>
          <span className="text-text-primary font-semibold">Camera: {altitudeMeters} m</span>
          <span>•</span>
          <span className="text-text-secondary">{dmsCoords}</span>
          <span>•</span>
          <span className="text-accent font-semibold">4 m</span>
        </div>
      </div>

      {/* Selected POI Activity Card */}
      {selectedPoi && (
        <div className="absolute bottom-4 left-3 right-16 sm:bottom-16 sm:left-5 sm:right-auto sm:max-w-sm z-30 glass-strong rounded-2xl p-3.5 sm:p-4 border border-accent/50 shadow-2xl animate-fade-in-up">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl flex-shrink-0">{selectedPoi.icon}</span>
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-accent font-bold uppercase tracking-wider truncate">
                  {selectedPoi.category}
                </div>
                <h4 className="text-sm font-bold text-text-primary truncate">{selectedPoi.title}</h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPoi(null)}
              aria-label="Close landmark card"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover text-xs transition-colors cursor-pointer flex-shrink-0"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-text-secondary mb-3">
            Real satellite location in {leg.destination.name}. Zoom level allows viewing individual rooftops, courtyards, and streets.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedPoi.lat},${selectedPoi.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-500 text-xs font-semibold hover:bg-sky-500/25 transition-colors"
            >
              <span>📍 Google Maps</span>
              <ExternalLink size={11} />
            </a>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(selectedPoi.title + ' ' + leg.destination.name + ' official guide')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-accent/15 border border-accent/40 text-accent text-xs font-semibold hover:bg-accent/25 transition-colors"
            >
              <span>🌐 Website Guide</span>
              <ExternalLink size={11} />
            </a>
            <a
              href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(selectedPoi.title + ' ' + leg.destination.name + ' photos')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-accent-warm/15 border border-accent-warm/40 text-accent-warm text-xs font-semibold hover:bg-accent-warm/25 transition-colors"
            >
              <span>📸 Photo Gallery</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
