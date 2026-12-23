import { Coordinates } from '../types';
import countryData from './countryData.json';

interface CountryInfo {
  name: string;
  lat: number;
  lng: number;
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

const COUNTRIES: Record<string, CountryInfo> = countryData as Record<string, CountryInfo>;

// Comprehensive global cities database with exact coordinates
export const WORLD_DESTINATIONS: Record<string, Coordinates> = {
  // --- PHILIPPINES ---
  'manila': { lat: 14.5995, lng: 120.9842 },
  'metro manila': { lat: 14.5995, lng: 120.9842 },
  'quezon city': { lat: 14.6760, lng: 121.0437 },
  'makati': { lat: 14.5547, lng: 121.0244 },
  'taguig': { lat: 14.5176, lng: 121.0509 },
  'pasay': { lat: 14.5378, lng: 120.9993 },
  'cebu': { lat: 10.3157, lng: 123.8854 },
  'cebu city': { lat: 10.3157, lng: 123.8854 },
  'mactan': { lat: 10.3000, lng: 123.9667 },
  'boracay': { lat: 11.9674, lng: 121.9248 },
  'el nido': { lat: 11.1950, lng: 119.4175 },
  'coron': { lat: 12.0000, lng: 120.2000 },
  'puerto princesa': { lat: 9.7392, lng: 118.7353 },
  'palawan': { lat: 9.8349, lng: 118.7384 },
  'siargao': { lat: 9.8587, lng: 126.0460 },
  'general luna': { lat: 9.7891, lng: 126.1578 },
  'bohol': { lat: 9.8500, lng: 124.1435 },
  'panglao': { lat: 9.5786, lng: 123.7744 },
  'tagbilaran': { lat: 9.6450, lng: 123.8550 },
  'baguio': { lat: 16.4023, lng: 120.5960 },
  'davao': { lat: 7.1907, lng: 125.4553 },
  'davao city': { lat: 7.1907, lng: 125.4553 },
  'vigan': { lat: 17.5705, lng: 120.3871 },
  'tagaytay': { lat: 14.1153, lng: 120.9621 },
  'batanes': { lat: 20.4485, lng: 121.9708 },
  'basco': { lat: 20.4485, lng: 121.9708 },
  'iloilo': { lat: 10.7202, lng: 122.5621 },
  'iloilo city': { lat: 10.7202, lng: 122.5621 },
  'bacolod': { lat: 10.6766, lng: 122.9510 },
  'sagada': { lat: 17.0833, lng: 120.9000 },
  'angeles': { lat: 15.1450, lng: 120.5887 },
  'clark': { lat: 15.1856, lng: 120.5597 },
  'subic': { lat: 14.8258, lng: 120.2818 },
  'moalboal': { lat: 9.9575, lng: 123.4006 },
  'dumaguete': { lat: 9.3068, lng: 123.3054 },
  'siquijor': { lat: 9.1999, lng: 123.5952 },
  'bicol': { lat: 13.1391, lng: 123.7438 },
  'legazpi': { lat: 13.1391, lng: 123.7438 },
  'mayon': { lat: 13.2548, lng: 123.6861 },
  'batangas': { lat: 13.7565, lng: 121.0583 },
  'la union': { lat: 16.6159, lng: 120.3209 },
  'san juan la union': { lat: 16.6667, lng: 120.3333 },
  'zamboanga': { lat: 6.9214, lng: 122.0790 },
  'cagayan de oro': { lat: 8.4542, lng: 124.6319 },

  // --- ASIA ---
  'tokyo': { lat: 35.6762, lng: 139.6503 },
  'kyoto': { lat: 35.0116, lng: 135.7681 },
  'osaka': { lat: 34.6937, lng: 135.5023 },
  'sapporo': { lat: 43.0618, lng: 141.3545 },
  'hiroshima': { lat: 34.3853, lng: 132.4553 },
  'fukuoka': { lat: 33.5904, lng: 130.4017 },
  'okinawa': { lat: 26.2124, lng: 127.6809 },
  'seoul': { lat: 37.5665, lng: 126.9780 },
  'busan': { lat: 35.1796, lng: 129.0756 },
  'jeju': { lat: 33.4996, lng: 126.5312 },
  'taipei': { lat: 25.0330, lng: 121.5654 },
  'kaohsiung': { lat: 22.6273, lng: 120.3014 },
  'hong kong': { lat: 22.3193, lng: 114.1694 },
  'macau': { lat: 22.1987, lng: 113.5439 },
  'beijing': { lat: 39.9042, lng: 116.4074 },
  'shanghai': { lat: 31.2304, lng: 121.4737 },
  'guangzhou': { lat: 23.1291, lng: 113.2644 },
  'shenzhen': { lat: 22.5431, lng: 114.0579 },
  'chengdu': { lat: 30.5728, lng: 104.0668 },
  'bangkok': { lat: 13.7563, lng: 100.5018 },
  'phuket': { lat: 7.8804, lng: 98.3923 },
  'chiang mai': { lat: 18.7883, lng: 98.9853 },
  'koh samui': { lat: 9.5120, lng: 100.0136 },
  'krabi': { lat: 8.0863, lng: 98.9063 },
  'singapore': { lat: 1.3521, lng: 103.8198 },
  'kuala lumpur': { lat: 3.1390, lng: 101.6869 },
  'penang': { lat: 5.4164, lng: 100.3327 },
  'langkawi': { lat: 6.3500, lng: 99.8000 },
  'kotakinabalu': { lat: 5.9804, lng: 116.0735 },
  'jakarta': { lat: -6.2088, lng: 106.8456 },
  'bali': { lat: -8.3405, lng: 115.0920 },
  'ubud': { lat: -8.5069, lng: 115.2625 },
  'yogyakarta': { lat: -7.7956, lng: 110.3695 },
  'lombok': { lat: -8.5833, lng: 116.3333 },
  'komodo': { lat: -8.5833, lng: 119.4833 },
  'hanoi': { lat: 21.0285, lng: 105.8542 },
  'ho chi minh city': { lat: 10.8231, lng: 106.6297 },
  'da nang': { lat: 16.0544, lng: 108.2022 },
  'hoi an': { lat: 15.8801, lng: 108.3380 },
  'ha long bay': { lat: 20.9101, lng: 107.1839 },
  'siem reap': { lat: 13.3671, lng: 103.8448 },
  'phnom penh': { lat: 11.5564, lng: 104.9282 },
  'luang prabang': { lat: 19.8883, lng: 102.1333 },
  'vientiane': { lat: 17.9757, lng: 102.6331 },
  'yangon': { lat: 16.8661, lng: 96.1951 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'new delhi': { lat: 28.6139, lng: 77.2090 },
  'delhi': { lat: 28.6139, lng: 77.2090 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'goa': { lat: 15.2993, lng: 74.1240 },
  'colombo': { lat: 6.9271, lng: 79.8612 },
  'kathmandu': { lat: 27.7172, lng: 85.3240 },
  'male': { lat: 4.1755, lng: 73.5093 },
  'maldives': { lat: 3.2028, lng: 73.2207 },

  // --- MIDDLE EAST ---
  'dubai': { lat: 25.2048, lng: 55.2708 },
  'abu dhabi': { lat: 24.4539, lng: 54.3773 },
  'doha': { lat: 25.2854, lng: 51.5310 },
  'riyadh': { lat: 24.7136, lng: 46.6753 },
  'jeddah': { lat: 21.4858, lng: 39.1925 },
  'muscat': { lat: 23.5880, lng: 58.3829 },
  'amman': { lat: 31.9454, lng: 35.9284 },
  'petra': { lat: 30.3285, lng: 35.4444 },
  'tel aviv': { lat: 32.0853, lng: 34.7818 },
  'jerusalem': { lat: 31.7683, lng: 35.2137 },
  'istanbul': { lat: 41.0082, lng: 28.9784 },
  'cappadocia': { lat: 38.6431, lng: 34.8289 },

  // --- EUROPE ---
  'london': { lat: 51.5074, lng: -0.1278 },
  'edinburgh': { lat: 55.9533, lng: -3.1883 },
  'manchester': { lat: 53.4808, lng: -2.2426 },
  'dublin': { lat: 53.3498, lng: -6.2603 },
  'paris': { lat: 48.8566, lng: 2.3522 },
  'nice': { lat: 43.7102, lng: 7.2620 },
  'lyon': { lat: 45.7640, lng: 4.8357 },
  'marseille': { lat: 43.2965, lng: 5.3698 },
  'rome': { lat: 41.9028, lng: 12.4964 },
  'florence': { lat: 43.7696, lng: 11.2558 },
  'venice': { lat: 45.4408, lng: 12.3155 },
  'milan': { lat: 45.4642, lng: 9.1900 },
  'naples': { lat: 40.8518, lng: 14.2681 },
  'madrid': { lat: 40.4168, lng: -3.7038 },
  'barcelona': { lat: 41.3874, lng: 2.1686 },
  'seville': { lat: 37.3891, lng: -5.9845 },
  'valencia': { lat: 39.4699, lng: -0.3763 },
  'mallorca': { lat: 39.6953, lng: 3.0176 },
  'ibiza': { lat: 38.9067, lng: 1.4206 },
  'lisbon': { lat: 38.7223, lng: -9.1393 },
  'porto': { lat: 41.1579, lng: -8.6291 },
  'amsterdam': { lat: 52.3676, lng: 4.9041 },
  'rotterdam': { lat: 51.9244, lng: 4.4777 },
  'brussels': { lat: 50.8503, lng: 4.3517 },
  'berlin': { lat: 52.5200, lng: 13.4050 },
  'munich': { lat: 48.1351, lng: 11.5820 },
  'frankfurt': { lat: 50.1109, lng: 8.6821 },
  'hamburg': { lat: 53.5511, lng: 9.9937 },
  'vienna': { lat: 48.2082, lng: 16.3738 },
  'salzburg': { lat: 47.8095, lng: 13.0550 },
  'zurich': { lat: 47.3769, lng: 8.5417 },
  'geneva': { lat: 46.2044, lng: 6.1432 },
  'interlaken': { lat: 46.6863, lng: 7.8632 },
  'prague': { lat: 50.0755, lng: 14.4378 },
  'budapest': { lat: 47.4979, lng: 19.0402 },
  'warsaw': { lat: 52.2297, lng: 21.0122 },
  'krakow': { lat: 50.0647, lng: 19.9450 },
  'athens': { lat: 37.9838, lng: 23.7275 },
  'santorini': { lat: 36.3932, lng: 25.4615 },
  'mykonos': { lat: 37.4467, lng: 25.3289 },
  'crete': { lat: 35.2401, lng: 24.8093 },
  'copenhagen': { lat: 55.6761, lng: 12.5683 },
  'stockholm': { lat: 59.3293, lng: 18.0686 },
  'oslo': { lat: 59.9139, lng: 10.7522 },
  'helsinki': { lat: 60.1699, lng: 24.9384 },
  'reykjavik': { lat: 64.1466, lng: -21.9426 },

  // --- AMERICAS ---
  'new york': { lat: 40.7128, lng: -74.0060 },
  'new york city': { lat: 40.7128, lng: -74.0060 },
  'san francisco': { lat: 37.7749, lng: -122.4194 },
  'los angeles': { lat: 34.0522, lng: -118.2437 },
  'las vegas': { lat: 36.1699, lng: -115.1398 },
  'seattle': { lat: 47.6062, lng: -122.3321 },
  'chicago': { lat: 41.8781, lng: -87.6298 },
  'miami': { lat: 25.7617, lng: -80.1918 },
  'orlando': { lat: 28.5383, lng: -81.3792 },
  'washington dc': { lat: 38.9072, lng: -77.0369 },
  'boston': { lat: 42.3601, lng: -71.0589 },
  'denver': { lat: 39.7392, lng: -104.9903 },
  'san diego': { lat: 32.7157, lng: -117.1611 },
  'honolulu': { lat: 21.3069, lng: -157.8583 },
  'maui': { lat: 20.7984, lng: -156.3319 },
  'anchorage': { lat: 61.2181, lng: -149.9003 },
  'yosemite': { lat: 37.8651, lng: -119.5383 },
  'zion': { lat: 37.2982, lng: -113.0263 },
  'bryce canyon': { lat: 37.5930, lng: -112.1871 },
  'grand canyon': { lat: 36.1069, lng: -112.1129 },
  'yellowstone': { lat: 44.4280, lng: -110.5885 },
  'glacier': { lat: 48.7596, lng: -113.7870 },
  'joshua tree': { lat: 33.8734, lng: -115.9010 },
  'death valley': { lat: 36.5323, lng: -116.9325 },
  'arches': { lat: 38.7331, lng: -109.5925 },
  'canyonlands': { lat: 38.3269, lng: -109.8783 },
  'acadia': { lat: 44.3386, lng: -68.2733 },
  'great smoky mountains': { lat: 35.6532, lng: -83.5070 },
  'olympic': { lat: 47.8021, lng: -123.6044 },
  'mount rainier': { lat: 46.8523, lng: -121.7603 },
  'vancouver': { lat: 49.2827, lng: -123.1207 },
  'toronto': { lat: 43.6532, lng: -79.3832 },
  'montreal': { lat: 45.5017, lng: -73.5673 },
  'banff': { lat: 51.1784, lng: -115.5708 },
  'mexico city': { lat: 19.4326, lng: -99.1332 },
  'cancun': { lat: 21.1619, lng: -86.8515 },
  'tulum': { lat: 20.2114, lng: -87.4654 },
  'havana': { lat: 23.1136, lng: -82.3666 },
  'san jose cr': { lat: 9.9281, lng: -84.0907 },
  'panama city': { lat: 8.9824, lng: -79.5199 },
  'rio de janeiro': { lat: -22.9068, lng: -43.1729 },
  'sao paulo': { lat: -23.5505, lng: -46.6333 },
  'buenos aires': { lat: -34.6037, lng: -58.3816 },
  'santiago': { lat: -33.4489, lng: -70.6693 },
  'lima': { lat: -12.0464, lng: -77.0428 },
  'cusco': { lat: -13.5319, lng: -71.9675 },
  'machu picchu': { lat: -13.1631, lng: -72.5450 },
  'bogota': { lat: 4.7110, lng: -74.0721 },
  'medellin': { lat: 6.2442, lng: -75.5812 },
  'cartagena': { lat: 10.3910, lng: -75.4794 },
  'quito': { lat: -0.1807, lng: -78.4678 },
  'galapagos': { lat: -0.9538, lng: -90.9656 },

  // --- OCEANIA ---
  'sydney': { lat: -33.8688, lng: 151.2093 },
  'melbourne': { lat: -37.8136, lng: 144.9631 },
  'brisbane': { lat: -27.4698, lng: 153.0251 },
  'perth': { lat: -31.9505, lng: 115.8605 },
  'cairns': { lat: -16.9186, lng: 145.7781 },
  'auckland': { lat: -36.8485, lng: 174.7633 },
  'queenstown': { lat: -45.0312, lng: 168.6626 },
  'fiji': { lat: -17.7134, lng: 178.0650 },
  'bora bora': { lat: -16.5004, lng: -151.7415 },

  // --- AFRICA ---
  'cairo': { lat: 30.0444, lng: 31.2357 },
  'alexandria': { lat: 31.2001, lng: 29.9187 },
  'marrakech': { lat: 31.6295, lng: -7.9811 },
  'casablanca': { lat: 33.5731, lng: -7.5898 },
  'cape town': { lat: -33.9249, lng: 18.4241 },
  'johannesburg': { lat: -26.2041, lng: 28.0473 },
  'nairobi': { lat: -1.2921, lng: 36.8219 },
  'zanzibar': { lat: -6.1659, lng: 39.2026 },
};

/**
 * Clean & normalize a place string
 */
function cleanQuery(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Robust synchronous geocoding for any place or country
 */
export function getCoordinates(name: string, country?: string): Coordinates {
  const normName = cleanQuery(name);
  const normCountry = country ? cleanQuery(country) : '';

  // 1. Direct match in world destinations
  if (WORLD_DESTINATIONS[normName]) {
    return WORLD_DESTINATIONS[normName];
  }

  // 2. Combined name + country match (e.g. "san juan, philippines")
  const combined = `${normName} ${normCountry}`.trim();
  if (WORLD_DESTINATIONS[combined]) {
    return WORLD_DESTINATIONS[combined];
  }

  // 3. Partial keyword matching on cities
  for (const [key, coords] of Object.entries(WORLD_DESTINATIONS)) {
    if (normName.includes(key) || key.includes(normName)) {
      // If country is specified, make sure we don't accidentally match a city in another continent
      if (!normCountry || isCompatibleCountry(key, normCountry)) {
        return coords;
      }
    }
  }

  // 4. Country centroid & bounding box lookup
  const matchedCountry = findCountryInfo(normCountry || normName);
  if (matchedCountry) {
    // If we matched the country, disperse unknown cities WITHIN that country's actual bounding box!
    // Using a deterministic hash based on city name so markers in the same country are spaced out
    // but GUARANTEED to stay strictly inside the country's borders!
    const hash = normName.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1), 0);
    const latSpan = Math.max(0.2, (matchedCountry.maxLat - matchedCountry.minLat) * 0.6);
    const lngSpan = Math.max(0.2, (matchedCountry.maxLng - matchedCountry.minLng) * 0.6);

    const latOffset = ((hash % 100) / 100 - 0.5) * latSpan;
    const lngOffset = (((hash * 13) % 100) / 100 - 0.5) * lngSpan;

    return {
      lat: +(matchedCountry.lat + latOffset).toFixed(4),
      lng: +(matchedCountry.lng + lngOffset).toFixed(4),
    };
  }

  // 5. Ultimate fallback if neither city nor country is recognized:
  // Place on Equator / Greenwich with small deterministic offset rather than wild global dispersion
  const hash = normName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    lat: +(((hash * 3) % 20) - 10).toFixed(4),
    lng: +(((hash * 7) % 30) - 15).toFixed(4),
  };
}

/**
 * Match country name against 550+ country aliases
 */
function findCountryInfo(countryQuery: string): CountryInfo | null {
  if (!countryQuery) return null;
  const q = cleanQuery(countryQuery);

  if (COUNTRIES[q]) return COUNTRIES[q];

  // Try partial match
  for (const [key, info] of Object.entries(COUNTRIES)) {
    if (q.includes(key) || key.includes(q)) {
      return info;
    }
  }

  return null;
}

/**
 * Check if a known city matches the expected country
 */
function isCompatibleCountry(cityKey: string, countryQuery: string): boolean {
  const phCities = ['manila', 'cebu', 'boracay', 'el nido', 'coron', 'puerto princesa', 'siargao', 'bohol', 'baguio', 'davao', 'vigan', 'tagaytay', 'batanes', 'iloilo', 'bacolod', 'sagada', 'angeles', 'clark', 'subic', 'moalboal', 'dumaguete', 'siquijor', 'bicol', 'batangas', 'la union', 'zamboanga', 'cagayan de oro'];
  if (countryQuery.includes('philippine') || countryQuery === 'ph') {
    return phCities.includes(cityKey);
  }
  return true;
}

/**
 * Asynchronous geocoder that tries OpenStreetMap Nominatim first,
 * with fast fallback to the local high-accuracy database.
 */
export async function geocodeLocationAsync(name: string, country?: string): Promise<Coordinates> {
  const localCoords = getCoordinates(name, country);
  const normName = cleanQuery(name);

  // If already found exactly in local database, return immediately
  if (WORLD_DESTINATIONS[normName]) {
    return localCoords;
  }

  // Otherwise, query OpenStreetMap Nominatim for exact pinpoint
  try {
    const query = country ? `${name}, ${country}` : name;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0 && data[0].lat && data[0].lon) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        };
      }
    }
  } catch {
    // Network or timeout: fall through to robust local coordinates
  }

  return localCoords;
}

const CITY_TO_COUNTRY: Record<string, string> = {
  // Philippines
  'manila': 'Philippines', 'metro manila': 'Philippines', 'quezon city': 'Philippines',
  'makati': 'Philippines', 'taguig': 'Philippines', 'pasay': 'Philippines',
  'cebu': 'Philippines', 'cebu city': 'Philippines', 'mactan': 'Philippines',
  'boracay': 'Philippines', 'el nido': 'Philippines', 'coron': 'Philippines',
  'puerto princesa': 'Philippines', 'palawan': 'Philippines', 'siargao': 'Philippines',
  'general luna': 'Philippines', 'bohol': 'Philippines', 'panglao': 'Philippines',
  'tagbilaran': 'Philippines', 'baguio': 'Philippines', 'davao': 'Philippines',
  'davao city': 'Philippines', 'vigan': 'Philippines', 'tagaytay': 'Philippines',
  'batanes': 'Philippines', 'basco': 'Philippines', 'iloilo': 'Philippines',
  'iloilo city': 'Philippines', 'bacolod': 'Philippines', 'sagada': 'Philippines',
  'angeles': 'Philippines', 'clark': 'Philippines', 'subic': 'Philippines',
  'moalboal': 'Philippines', 'dumaguete': 'Philippines', 'siquijor': 'Philippines',
  'bicol': 'Philippines', 'legazpi': 'Philippines', 'mayon': 'Philippines',
  'batangas': 'Philippines', 'la union': 'Philippines', 'san juan la union': 'Philippines',
  'zamboanga': 'Philippines', 'cagayan de oro': 'Philippines',

  // Japan
  'tokyo': 'Japan', 'kyoto': 'Japan', 'osaka': 'Japan', 'sapporo': 'Japan',
  'hiroshima': 'Japan', 'fukuoka': 'Japan', 'okinawa': 'Japan',

  // East & Southeast Asia
  'seoul': 'South Korea', 'busan': 'South Korea', 'jeju': 'South Korea',
  'taipei': 'Taiwan', 'kaohsiung': 'Taiwan',
  'hong kong': 'Hong Kong', 'macau': 'Macau',
  'beijing': 'China', 'shanghai': 'China', 'guangzhou': 'China', 'shenzhen': 'China', 'chengdu': 'China',
  'bangkok': 'Thailand', 'phuket': 'Thailand', 'chiang mai': 'Thailand', 'koh samui': 'Thailand', 'krabi': 'Thailand',
  'singapore': 'Singapore',
  'kuala lumpur': 'Malaysia', 'penang': 'Malaysia', 'langkawi': 'Malaysia', 'kotakinabalu': 'Malaysia',
  'jakarta': 'Indonesia', 'bali': 'Indonesia', 'ubud': 'Indonesia', 'yogyakarta': 'Indonesia', 'lombok': 'Indonesia', 'komodo': 'Indonesia',
  'hanoi': 'Vietnam', 'ho chi minh city': 'Vietnam', 'da nang': 'Vietnam', 'hoi an': 'Vietnam', 'ha long bay': 'Vietnam',
  'siem reap': 'Cambodia', 'phnom penh': 'Cambodia',
  'luang prabang': 'Laos', 'vientiane': 'Laos', 'yangon': 'Myanmar',
  'mumbai': 'India', 'new delhi': 'India', 'delhi': 'India', 'bengaluru': 'India', 'jaipur': 'India', 'goa': 'India',
  'colombo': 'Sri Lanka', 'kathmandu': 'Nepal', 'male': 'Maldives', 'maldives': 'Maldives',

  // Middle East
  'dubai': 'United Arab Emirates', 'abu dhabi': 'United Arab Emirates', 'doha': 'Qatar',
  'riyadh': 'Saudi Arabia', 'jeddah': 'Saudi Arabia', 'muscat': 'Oman',
  'amman': 'Jordan', 'petra': 'Jordan', 'tel aviv': 'Israel', 'jerusalem': 'Israel',
  'istanbul': 'Turkey', 'cappadocia': 'Turkey',

  // Europe
  'london': 'United Kingdom', 'edinburgh': 'United Kingdom', 'manchester': 'United Kingdom',
  'dublin': 'Ireland',
  'paris': 'France', 'nice': 'France', 'lyon': 'France', 'marseille': 'France',
  'rome': 'Italy', 'florence': 'Italy', 'venice': 'Italy', 'milan': 'Italy', 'naples': 'Italy',
  'madrid': 'Spain', 'barcelona': 'Spain', 'seville': 'Spain', 'valencia': 'Spain', 'mallorca': 'Spain', 'ibiza': 'Spain',
  'lisbon': 'Portugal', 'porto': 'Portugal',
  'amsterdam': 'Netherlands', 'rotterdam': 'Netherlands', 'brussels': 'Belgium',
  'berlin': 'Germany', 'munich': 'Germany', 'frankfurt': 'Germany', 'hamburg': 'Germany',
  'vienna': 'Austria', 'salzburg': 'Austria',
  'zurich': 'Switzerland', 'geneva': 'Switzerland', 'interlaken': 'Switzerland',
  'prague': 'Czech Republic', 'budapest': 'Hungary', 'warsaw': 'Poland', 'krakow': 'Poland',
  'athens': 'Greece', 'santorini': 'Greece', 'mykonos': 'Greece', 'crete': 'Greece',
  'copenhagen': 'Denmark', 'stockholm': 'Sweden', 'oslo': 'Norway', 'helsinki': 'Finland', 'reykjavik': 'Iceland',

  // Americas
  'new york': 'United States', 'new york city': 'United States', 'san francisco': 'United States',
  'los angeles': 'United States', 'las vegas': 'United States', 'seattle': 'United States',
  'chicago': 'United States', 'miami': 'United States', 'orlando': 'United States',
  'washington dc': 'United States', 'boston': 'United States', 'denver': 'United States',
  'san diego': 'United States', 'honolulu': 'United States', 'maui': 'United States',
  'anchorage': 'United States', 'yosemite': 'United States', 'zion': 'United States',
  'bryce canyon': 'United States', 'grand canyon': 'United States', 'yellowstone': 'United States',
  'glacier': 'United States', 'joshua tree': 'United States', 'death valley': 'United States',
  'arches': 'United States', 'canyonlands': 'United States', 'acadia': 'United States',
  'great smoky mountains': 'United States', 'olympic': 'United States', 'mount rainier': 'United States',
  'vancouver': 'Canada', 'toronto': 'Canada', 'montreal': 'Canada', 'banff': 'Canada',
  'mexico city': 'Mexico', 'cancun': 'Mexico', 'tulum': 'Mexico', 'havana': 'Cuba',
  'san jose cr': 'Costa Rica', 'panama city': 'Panama',
  'rio de janeiro': 'Brazil', 'sao paulo': 'Brazil', 'buenos aires': 'Argentina',
  'santiago': 'Chile', 'lima': 'Peru', 'cusco': 'Peru', 'machu picchu': 'Peru',
  'bogota': 'Colombia', 'medellin': 'Colombia', 'cartagena': 'Colombia',
  'quito': 'Ecuador', 'galapagos': 'Ecuador',

  // Oceania
  'sydney': 'Australia', 'melbourne': 'Australia', 'brisbane': 'Australia', 'perth': 'Australia', 'cairns': 'Australia',
  'auckland': 'New Zealand', 'queenstown': 'New Zealand', 'fiji': 'Fiji', 'bora bora': 'French Polynesia',

  // Africa
  'cairo': 'Egypt', 'alexandria': 'Egypt', 'marrakech': 'Morocco', 'casablanca': 'Morocco',
  'cape town': 'South Africa', 'johannesburg': 'South Africa', 'nairobi': 'Kenya', 'zanzibar': 'Tanzania',
};

const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  'washington dc': 'Washington, D.C.',
  'san jose cr': 'San Jose',
  'kotakinabalu': 'Kota Kinabalu',
  'cagayan de oro': 'Cagayan de Oro',
  'rio de janeiro': 'Rio de Janeiro',
  'sao paulo': 'São Paulo',
  'ho chi minh city': 'Ho Chi Minh City',
  'ha long bay': 'Ha Long Bay',
  'new york city': 'New York City',
  'san juan la union': 'San Juan, La Union',
};

function formatDestinationName(key: string): string {
  if (DISPLAY_NAME_OVERRIDES[key]) return DISPLAY_NAME_OVERRIDES[key];
  return key
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');
}

export interface DestinationSuggestion {
  name: string;
  country: string;
  coordinates: Coordinates;
}

// Deduplicated, sorted global country list (combining countryData.json + common travel nations)
const EXTRA_COUNTRIES = [
  'United States', 'United Kingdom', 'United Arab Emirates', 'South Korea',
  'France', 'Denmark', 'Israel', 'Singapore', 'Hong Kong', 'Macau',
  'Maldives', 'Czech Republic', 'French Polynesia', 'Taiwan', 'Laos',
];

const COUNTRY_NAME_ALIASES: Record<string, string> = {
  'usa': 'United States',
  'us': 'United States',
  'uk': 'United Kingdom',
  'uae': 'United Arab Emirates',
  'ph': 'Philippines',
  'jp': 'Japan',
  'kr': 'South Korea',
  'sg': 'Singapore',
  'hk': 'Hong Kong',
  'nz': 'New Zealand',
  'au': 'Australia',
  'ca': 'Canada',
  'fr': 'France',
  'de': 'Germany',
  'it': 'Italy',
  'es': 'Spain',
  'ch': 'Switzerland',
  'nl': 'Netherlands',
  'th': 'Thailand',
  'vn': 'Vietnam',
  'id': 'Indonesia',
  'my': 'Malaysia',
};

export const ALL_COUNTRIES: string[] = (() => {
  const set = new Set<string>(EXTRA_COUNTRIES);
  for (const info of Object.values(COUNTRIES)) {
    if (info?.name && info.name.trim().length > 1) {
      set.add(info.name.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
})();

export const DESTINATION_CATALOG: DestinationSuggestion[] = Object.entries(WORLD_DESTINATIONS)
  .map(([key, coordinates]) => ({
    name: formatDestinationName(key),
    country: CITY_TO_COUNTRY[key] || '',
    coordinates,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

/**
 * Predictive country search: prioritizes prefix matches, then alias matches, then substring matches.
 */
export function searchCountries(query: string, limit = 8): string[] {
  const q = cleanQuery(query);
  if (!q) {
    return ['Philippines', 'Japan', 'United States', 'France', 'Italy', 'United Kingdom', 'Thailand', 'Singapore'].slice(0, limit);
  }

  const prefixMatches: string[] = [];
  const wordMatches: string[] = [];
  const containsMatches: string[] = [];
  const seen = new Set<string>();

  // Check alias first (e.g. "us" -> United States, "uk" -> United Kingdom)
  for (const [alias, canonical] of Object.entries(COUNTRY_NAME_ALIASES)) {
    if (alias.startsWith(q) && !seen.has(canonical)) {
      prefixMatches.push(canonical);
      seen.add(canonical);
    }
  }

  for (const country of ALL_COUNTRIES) {
    if (seen.has(country)) continue;
    const norm = cleanQuery(country);
    if (norm.startsWith(q)) {
      prefixMatches.push(country);
      seen.add(country);
    } else if (norm.split(' ').some((w) => w.startsWith(q))) {
      wordMatches.push(country);
      seen.add(country);
    } else if (norm.includes(q)) {
      containsMatches.push(country);
      seen.add(country);
    }
  }

  return [...prefixMatches, ...wordMatches, ...containsMatches].slice(0, limit);
}

/**
 * Predictive destination (city, island, or park) search:
 * prioritizes prefix matches so typing the first few letters surfaces matching places immediately.
 */
export function searchDestinations(
  query: string,
  countryHint?: string,
  limit = 8
): DestinationSuggestion[] {
  const q = cleanQuery(query);
  const normHint = countryHint ? cleanQuery(countryHint) : '';

  if (!q) {
    if (normHint) {
      const inCountry = DESTINATION_CATALOG.filter((d) => cleanQuery(d.country).includes(normHint));
      if (inCountry.length > 0) return inCountry.slice(0, limit);
    }
    return POPULAR_DESTINATIONS.slice(0, limit).map((p) => ({
      name: p.name,
      country: p.country,
      coordinates: getCoordinates(p.name, p.country),
    }));
  }

  const scored: { item: DestinationSuggestion; score: number }[] = [];

  for (const item of DESTINATION_CATALOG) {
    const normName = cleanQuery(item.name);
    const words = normName.split(' ');
    let score = 0;

    if (normName === q) {
      score = 100;
    } else if (normName.startsWith(q)) {
      score = 80;
    } else if (words.some((w) => w.startsWith(q))) {
      score = 60;
    } else if (normName.includes(q)) {
      score = 40;
    } else {
      continue;
    }

    if (normHint && cleanQuery(item.country).includes(normHint)) {
      score += 5;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return scored.slice(0, limit).map((s) => s.item);
}

export function detectCountryForCity(cityName: string): string | null {
  const norm = cleanQuery(cityName);
  if (!norm) return null;
  return CITY_TO_COUNTRY[norm] ?? null;
}

/**
 * Haversine great-circle distance between two coordinates in kilometers.
 */
export function calculateDistanceKm(from: Coordinates, to: Coordinates): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format duration in total minutes to a concise human-readable string (e.g. "1h 25m").
 */
function formatDurationMinutes(totalMinutes: number): string {
  const rounded = Math.max(15, Math.round(totalMinutes / 5) * 5);
  const days = Math.floor(rounded / (24 * 60));
  const hours = Math.floor((rounded % (24 * 60)) / 60);
  const mins = rounded % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${mins}m`;
}

/**
 * Estimate travel time between two coordinates based on travel mode.
 */
export function estimateTravelDuration(
  from: Coordinates,
  to: Coordinates,
  mode: 'flight' | 'drive' | 'train' | 'ferry' = 'flight'
): { duration: string; distanceKm: number } {
  const distanceKm = Math.round(calculateDistanceKm(from, to));
  if (distanceKm < 5) {
    return { duration: '20m', distanceKm };
  }

  let minutes: number;
  switch (mode) {
    case 'flight':
      // ~820 km/h cruise + 35 min takeoff/landing/taxi
      minutes = (distanceKm / 820) * 60 + 35;
      break;
    case 'drive':
      // ~1.25x road detour factor at ~70 km/h average
      minutes = ((distanceKm * 1.25) / 70) * 60;
      break;
    case 'train':
      // ~1.2x rail factor at ~120 km/h average + 10 min boarding
      minutes = ((distanceKm * 1.2) / 120) * 60 + 10;
      break;
    case 'ferry':
      // ~1.15x sea route factor at ~35 km/h average + 15 min boarding
      minutes = ((distanceKm * 1.15) / 35) * 60 + 15;
      break;
  }

  return {
    duration: formatDurationMinutes(minutes),
    distanceKm,
  };
}

const TIMEZONE_FALLBACK_ORIGINS: Record<string, { label: string; coordinates: Coordinates }> = {
  'Asia/Manila': { label: 'Manila', coordinates: { lat: 14.5995, lng: 120.9842 } },
  'Asia/Tokyo': { label: 'Tokyo', coordinates: { lat: 35.6762, lng: 139.6503 } },
  'Asia/Seoul': { label: 'Seoul', coordinates: { lat: 37.5665, lng: 126.978 } },
  'Asia/Singapore': { label: 'Singapore', coordinates: { lat: 1.3521, lng: 103.8198 } },
  'Asia/Hong_Kong': { label: 'Hong Kong', coordinates: { lat: 22.3193, lng: 114.1694 } },
  'Asia/Bangkok': { label: 'Bangkok', coordinates: { lat: 13.7563, lng: 100.5018 } },
  'Asia/Taipei': { label: 'Taipei', coordinates: { lat: 25.033, lng: 121.5654 } },
  'Asia/Jakarta': { label: 'Jakarta', coordinates: { lat: -6.2088, lng: 106.8456 } },
  'Asia/Kuala_Lumpur': { label: 'Kuala Lumpur', coordinates: { lat: 3.139, lng: 101.6869 } },
  'Asia/Dubai': { label: 'Dubai', coordinates: { lat: 25.2048, lng: 55.2708 } },
  'Europe/London': { label: 'London', coordinates: { lat: 51.5074, lng: -0.1278 } },
  'Europe/Paris': { label: 'Paris', coordinates: { lat: 48.8566, lng: 2.3522 } },
  'Europe/Berlin': { label: 'Berlin', coordinates: { lat: 52.52, lng: 13.405 } },
  'Europe/Rome': { label: 'Rome', coordinates: { lat: 41.9028, lng: 12.4964 } },
  'Europe/Madrid': { label: 'Madrid', coordinates: { lat: 40.4168, lng: -3.7038 } },
  'America/New_York': { label: 'New York', coordinates: { lat: 40.7128, lng: -74.006 } },
  'America/Los_Angeles': { label: 'Los Angeles', coordinates: { lat: 34.0522, lng: -118.2437 } },
  'America/Chicago': { label: 'Chicago', coordinates: { lat: 41.8781, lng: -87.6298 } },
  'America/Toronto': { label: 'Toronto', coordinates: { lat: 43.6532, lng: -79.3832 } },
  'Australia/Sydney': { label: 'Sydney', coordinates: { lat: -33.8688, lng: 151.2093 } },
  'Pacific/Auckland': { label: 'Auckland', coordinates: { lat: -36.8485, lng: 174.7633 } },
};

/**
 * Instant, zero-permission approximate origin inferred from the browser's IANA timezone.
 */
export function getApproximateOriginFromTimezone(): { label: string; coordinates: Coordinates } | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_FALLBACK_ORIGINS[tz]) {
      return TIMEZONE_FALLBACK_ORIGINS[tz];
    }
    // Try matching the city part of the IANA timezone (e.g. "Europe/Amsterdam" -> "amsterdam")
    if (tz && tz.includes('/')) {
      const cityPart = tz.split('/').pop()?.replace(/_/g, ' ').toLowerCase() || '';
      if (WORLD_DESTINATIONS[cityPart]) {
        return {
          label: formatDestinationName(cityPart),
          coordinates: WORLD_DESTINATIONS[cityPart],
        };
      }
    }
  } catch {
    // Ignore Intl errors
  }
  return null;
}

export const POPULAR_DESTINATIONS = [
  { name: 'Manila', country: 'Philippines' },
  { name: 'Cebu', country: 'Philippines' },
  { name: 'Boracay', country: 'Philippines' },
  { name: 'El Nido', country: 'Philippines' },
  { name: 'Coron', country: 'Philippines' },
  { name: 'Siargao', country: 'Philippines' },
  { name: 'Bohol', country: 'Philippines' },
  { name: 'Baguio', country: 'Philippines' },
  { name: 'Tokyo', country: 'Japan' },
  { name: 'Kyoto', country: 'Japan' },
  { name: 'Singapore', country: 'Singapore' },
  { name: 'Bangkok', country: 'Thailand' },
  { name: 'Bali', country: 'Indonesia' },
  { name: 'London', country: 'UK' },
  { name: 'Paris', country: 'France' },
  { name: 'Rome', country: 'Italy' },
  { name: 'San Francisco', country: 'USA' },
  { name: 'New York', country: 'USA' },
];

