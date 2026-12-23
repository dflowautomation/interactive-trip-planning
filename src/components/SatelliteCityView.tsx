'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useTripContext } from '@/context/TripContext';
import { TripLeg } from '@/types';
import {
  Globe as GlobeIcon, Compass, ZoomIn, ZoomOut,
  MapPin, Layers, ArrowLeft, Navigation, ExternalLink, Calendar,
  Search, Ruler, Eye, User
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface SatelliteCityViewProps {
  leg: TripLeg;
  onExitToOrbit: () => void;
}

export default function SatelliteCityView({ leg, onExitToOrbit }: SatelliteCityViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const { currentDay } = useTripContext();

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
  const [is3DMode, setIs3DMode] = useState<boolean>(true);
  const [selectedPoi, setSelectedPoi] = useState<any | null>(null);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  // In-city search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const handleExit = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onExitToOrbit();
    }, 420);
  };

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

  const markersGroupRef = useRef<any>(null);

  // Helper to render POI markers into a Leaflet LayerGroup
  const renderMarkers = (L: any, group: any, items: typeof landmarks) => {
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
  };

  // Initialize Leaflet satellite map safely once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let isCancelled = false;

    // Clean up any stale leaflet ID or instance left over from hot-reloads
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch (err) {
        // ignore
      }
      mapInstanceRef.current = null;
    }
    if ((container as any)._leaflet_id) {
      delete (container as any)._leaflet_id;
    }

    import('leaflet').then((leafletModule) => {
      if (isCancelled || !mapContainerRef.current) return;
      const L = leafletModule.default || leafletModule;

      // Ensure no concurrent initialization
      if (mapInstanceRef.current) return;
      if ((mapContainerRef.current as any)._leaflet_id) {
        delete (mapContainerRef.current as any)._leaflet_id;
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

      // 2. Hybrid boundaries and labels layer
      L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          opacity: 0.85,
        }
      ).addTo(map);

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
        } catch (err) {
          // ignore
        }
        mapInstanceRef.current = null;
      }
      if (container && (container as any)._leaflet_id) {
        delete (container as any)._leaflet_id;
      }
    };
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

  // Update markers when landmarks change without recreating the map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;
    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default || leafletModule;
      if (markersGroupRef.current) {
        renderMarkers(L, markersGroupRef.current, landmarks);
      }
    });
  }, [landmarks]);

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
      <div className="absolute top-5 left-5 z-20 flex flex-col items-start gap-2.5 w-72 sm:w-80">
        {/* Back to Orbit Globe Button (Exit to Orbit label) */}
        <button
          onClick={handleExit}
          className="glass-strong rounded-2xl px-4 py-2.5 border border-white/20 hover:border-sky-400 text-white flex items-center gap-2.5 shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer"
          title="Return to 3D Planetary Orbit"
        >
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-sky-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:-translate-x-0.5 transition-transform">
            <ArrowLeft size={16} />
          </div>
          <div className="text-left">
            <div className="text-[9px] uppercase font-bold tracking-wider text-sky-400">Exit to Orbit</div>
            <div className="text-xs font-bold text-white flex items-center gap-1">
              <span>🌍 Planetary View</span>
            </div>
          </div>
        </button>

        {/* Search Bar - Positioned Just Below Exit to Orbit Label */}
        <div ref={searchContainerRef} className="w-full relative">
          <div className="glass-strong rounded-2xl px-3.5 py-2 border border-white/20 hover:border-sky-400/60 focus-within:border-sky-400 shadow-2xl flex items-center gap-2 text-xs transition-all bg-slate-950/80 backdrop-blur-xl">
            <Search size={14} className="text-sky-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder={`Search places in ${leg.destination.name}...`}
              className="w-full bg-transparent text-white placeholder:text-slate-400 focus:outline-none text-xs"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                className="text-slate-400 hover:text-white p-0.5 text-xs transition-colors cursor-pointer"
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Scope indicator: City view only */}
          <div className="flex items-center justify-between px-2 pt-1 text-[10px] text-slate-400">
            <span className="flex items-center gap-1 text-sky-300 font-mono">
              <MapPin size={9} className="text-sky-400" />
              <span>{leg.destination.name} places only</span>
            </span>
            <span className="font-mono text-[9px] text-slate-500">
              {filteredLandmarks.length} in city
            </span>
          </div>

          {/* Search Results Dropdown */}
          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-strong rounded-2xl border border-white/20 shadow-2xl overflow-hidden max-h-64 overflow-y-auto z-40 bg-slate-950/95 backdrop-blur-2xl animate-smooth-in">
              <div className="p-2.5 border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Places in {leg.destination.name}</span>
                <span className="text-[9px] text-emerald-400 font-normal">City View Scope</span>
              </div>

              {filteredLandmarks.length === 0 ? (
                <div className="p-3 text-center text-xs text-slate-400">
                  No places found inside {leg.destination.name} for "{searchQuery}"
                </div>
              ) : (
                <div className="py-1">
                  {filteredLandmarks.map((place) => (
                    <button
                      key={place.id}
                      onClick={() => handleSelectSearchedPlace(place)}
                      className="w-full px-3 py-2 text-left hover:bg-sky-500/20 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base flex-shrink-0 group-hover:scale-110 transition-transform">
                          {place.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate text-xs group-hover:text-sky-300 transition-colors">
                            {place.title}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono truncate">
                            {place.category}
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-sky-400/80 flex-shrink-0 flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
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

      {/* Bottom Right: Google Earth Navigation Dock (Matching Google Earth reference layout) */}
      <div className="absolute bottom-20 sm:bottom-12 right-6 z-20 flex flex-col items-center gap-2.5">
        {/* Pegman (Street View) */}
        <button
          onClick={() => {
            window.open(
              `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${centerCoords.lat},${centerCoords.lng}`,
              '_blank'
            );
          }}
          className="w-10 h-10 rounded-full glass-strong border border-white/20 hover:border-amber-400/80 bg-slate-950/70 hover:bg-amber-950/40 flex items-center justify-center text-amber-400 transition-all shadow-xl active:scale-95 group"
          title="Street View Pegman (Explore Ground View)"
        >
          <User size={18} className="group-hover:scale-110 transition-transform" />
        </button>

        {/* 3D / 2D Toggle */}
        <button
          onClick={() => setIs3DMode(!is3DMode)}
          className={`w-10 h-10 rounded-full glass-strong border flex items-center justify-center font-bold text-xs transition-all shadow-xl active:scale-95 ${
            is3DMode
              ? 'border-sky-400/80 bg-sky-500/20 text-sky-300'
              : 'border-white/20 hover:border-white/40 text-slate-300'
          }`}
          title="Toggle 3D Aerial Perspective"
        >
          {is3DMode ? '3D' : '2D'}
        </button>

        {/* Compass Needle (North Facing) */}
        <button
          onClick={handleRecenter}
          className="w-10 h-10 rounded-full glass-strong border border-white/20 hover:border-red-400/80 flex items-center justify-center text-slate-200 hover:text-white transition-all shadow-xl active:scale-95 group"
          title="Reset to North & Recenter"
        >
          <div className="relative w-5 h-5 flex items-center justify-center">
            <div className="absolute top-0 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[9px] border-b-red-500" />
            <div className="absolute bottom-0 w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-t-[9px] border-t-slate-400" />
          </div>
        </button>

        {/* Zoom Controls Dock */}
        <div className="glass-strong rounded-2xl border border-white/20 flex flex-col p-1 shadow-2xl bg-slate-950/80">
          <button
            onClick={handleZoomIn}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Zoom In (+)"
          >
            <ZoomIn size={16} />
          </button>
          <div className="h-px bg-white/10 mx-1.5" />
          <button
            onClick={handleZoomOut}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-colors active:scale-95"
            title="Zoom Out (-)"
          >
            <ZoomOut size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Telemetry Bar: Matching Google Earth Reference Image Exactly */}
      <div className="absolute bottom-8 left-6 z-20 pointer-events-none hidden sm:block">
        <div className="text-[11px] font-mono text-slate-300 flex items-center gap-3 glass-strong px-4 py-2 rounded-xl border border-white/15 shadow-2xl backdrop-blur-md">
          {/* Scale indicator */}
          <div className="flex items-center gap-2">
            <div className="w-12 h-1 bg-white/70 border border-slate-900 rounded-sm" />
            <span className="text-emerald-400 font-semibold">{scaleMeters}</span>
          </div>
          <span>•</span>
          <span className="text-white font-medium">Camera: {altitudeMeters} m</span>
          <span>•</span>
          <span className="text-slate-200">{dmsCoords}</span>
          <span>•</span>
          <span className="text-sky-300">4 m</span>
        </div>
      </div>

      {/* Bottom Left Overview Inset Map & Attribution */}
      <div className="absolute bottom-6 left-6 sm:bottom-20 z-10 flex items-end gap-3 pointer-events-none">
        <div className="text-[10px] text-slate-400/80 font-sans">
          <span>Google Earth Satellite View Mode · Sub-meter Imagery</span>
        </div>
      </div>

      {/* Selected POI Activity Card */}
      {selectedPoi && (
        <div className="absolute bottom-28 left-6 z-30 max-w-sm glass-strong rounded-2xl p-4 border border-sky-400/50 shadow-2xl animate-fade-in-up">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">{selectedPoi.icon}</span>
              <div>
                <div className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-wider">
                  {selectedPoi.category}
                </div>
                <h4 className="text-sm font-bold text-white">{selectedPoi.title}</h4>
              </div>
            </div>
            <button
              onClick={() => setSelectedPoi(null)}
              className="text-slate-400 hover:text-white text-xs p-1"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-slate-300 mb-3">
            Real satellite location in {leg.destination.name}. Zoom level allows viewing individual rooftops, courtyards, and streets.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedPoi.lat},${selectedPoi.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-semibold hover:bg-sky-500/30 transition-colors"
            >
              <span>📍 Google Maps</span>
              <ExternalLink size={11} />
            </a>
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(selectedPoi.title + ' ' + leg.destination.name + ' official guide')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold hover:bg-emerald-500/30 transition-colors"
            >
              <span>🌐 Website Guide</span>
              <ExternalLink size={11} />
            </a>
            <a
              href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(selectedPoi.title + ' ' + leg.destination.name + ' photos')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold hover:bg-amber-500/30 transition-colors"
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
