import { Coordinates, Destination, TripLeg, ItineraryDay, BookingLink, DestinationInput, DayActivity, ActivityLink } from '@/types';
import { getCoordinates } from './geocoding';

export function getCoordinatesForCity(name: string, country?: string): Coordinates {
  return getCoordinates(name, country);
}

export function generateBookingLinks(dest: Destination, fromDest?: Destination): BookingLink[] {
  const links: BookingLink[] = [];
  const encodedDest = encodeURIComponent(dest.name);

  if (fromDest) {
    const encodedFrom = encodeURIComponent(fromDest.name);
    links.push({
      label: `Flights: ${fromDest.name} → ${dest.name}`,
      url: `https://www.google.com/travel/flights?q=Flights+from+${encodedFrom}+to+${encodedDest}`,
      type: 'flight',
      provider: 'Google Flights',
    });
    links.push({
      label: `Compare on Kayak`,
      url: `https://www.kayak.com/flights/${encodedFrom}-${encodedDest}`,
      type: 'flight',
      provider: 'Kayak',
    });
  }

  links.push({
    label: `Hotels in ${dest.name}`,
    url: `https://www.google.com/travel/hotels/${encodedDest}`,
    type: 'hotel',
    provider: 'Google Hotels',
  });
  links.push({
    label: `Booking.com`,
    url: `https://www.booking.com/searchresults.html?ss=${encodedDest}`,
    type: 'hotel',
    provider: 'Booking.com',
  });
  links.push({
    label: `Car Rental`,
    url: `https://www.kayak.com/cars/${encodedDest}`,
    type: 'car',
    provider: 'Kayak',
  });
  links.push({
    label: `Google Maps`,
    url: `https://www.google.com/maps/place/${encodedDest}`,
    type: 'map',
    provider: 'Google Maps',
  });

  // NPS links for recognized national parks
  const parkNames = ['yosemite', 'zion', 'bryce canyon', 'grand canyon', 'yellowstone',
    'glacier', 'joshua tree', 'death valley', 'arches', 'canyonlands', 'acadia',
    'great smoky mountains', 'olympic', 'mount rainier'];
  const normalizedName = dest.name.toLowerCase();
  for (const park of parkNames) {
    if (normalizedName.includes(park)) {
      const parkSlug = park.replace(/\s+/g, '');
      links.push({
        label: `NPS: ${dest.name}`,
        url: `https://www.nps.gov/${parkSlug.substring(0, 4)}/index.htm`,
        type: 'park',
        provider: 'National Park Service',
      });
      links.push({
        label: `Park Reservations`,
        url: `https://www.recreation.gov/search?q=${encodeURIComponent(park)}`,
        type: 'ticket',
        provider: 'Recreation.gov',
      });
      break;
    }
  }

  return links;
}

export function generateDrivingLink(from: Destination, to: Destination): string {
  return `https://www.google.com/maps/dir/${encodeURIComponent(from.name + ', ' + from.country)}/${encodeURIComponent(to.name + ', ' + to.country)}`;
}

interface RecommendedAccommodation {
  name: string;
  websiteUrl: string;
  photosUrl: string;
}

const CITY_RECOMMENDATIONS: Record<string, {
  hotels: [RecommendedAccommodation, RecommendedAccommodation];
}> = {
  manila: {
    hotels: [
      {
        name: 'The Manila Hotel (Historic 5-Star Landmark)',
        websiteUrl: 'https://www.manila-hotel.com.ph/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=The+Manila+Hotel+heritage+rooms+pool+photos',
      },
      {
        name: 'Diamond Hotel Philippines (Bayview Luxury)',
        websiteUrl: 'https://www.diamondhotel.com/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Diamond+Hotel+Philippines+Manila+bayview+photos',
      },
    ],
  },
  cebu: {
    hotels: [
      {
        name: 'Radisson Blu Hotel Cebu (City Center Luxury)',
        websiteUrl: 'https://www.radissonhotels.com/en-us/hotels/radisson-blu-cebu',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Radisson+Blu+Cebu+hotel+rooms+photos',
      },
      {
        name: 'Shangri-La Mactan Resort & Spa (Coastal Luxury)',
        websiteUrl: 'https://www.shangri-la.com/cebu/mactanresort/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Shangri-La+Mactan+Resort+Cebu+photos',
      },
    ],
  },
  boracay: {
    hotels: [
      {
        name: 'Discovery Shores Boracay (Station 1 Luxury)',
        websiteUrl: 'https://www.discoveryshoresboracay.com/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Discovery+Shores+Boracay+white+beach+photos',
      },
      {
        name: 'Shangri-La Boracay Resort & Spa (Private Beach)',
        websiteUrl: 'https://www.shangri-la.com/boracay/boracayresort/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Shangri-La+Boracay+private+villas+photos',
      },
    ],
  },
  tokyo: {
    hotels: [
      {
        name: 'Park Hyatt Tokyo (Shinjuku Skyline)',
        websiteUrl: 'https://www.hyatt.com/en-US/hotel/japan/park-hyatt-tokyo/tyoph',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Park+Hyatt+Tokyo+skyline+and+rooms+photos',
      },
      {
        name: 'Aman Tokyo (Otemachi Garden Sanctuary)',
        websiteUrl: 'https://www.aman.com/hotels/aman-tokyo',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Aman+Tokyo+suites+and+lounge+photos',
      },
    ],
  },
  'san francisco': {
    hotels: [
      {
        name: 'The Fairmont San Francisco (Nob Hill)',
        websiteUrl: 'https://www.fairmont-san-francisco.com/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Fairmont+San+Francisco+Nob+Hill+photos',
      },
      {
        name: 'Palace Hotel, Luxury Collection',
        websiteUrl: 'https://www.marriott.com/en-us/hotels/sfopl-palace-hotel-a-luxury-collection-hotel-san-francisco/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Palace+Hotel+San+Francisco+Garden+Court+photos',
      },
    ],
  },
  yosemite: {
    hotels: [
      {
        name: 'The Ahwahnee Hotel (Yosemite Valley Historic)',
        websiteUrl: 'https://www.travelyosemite.com/lodging/the-ahwahnee/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=The+Ahwahnee+Hotel+Yosemite+National+Park+photos',
      },
      {
        name: 'Yosemite Valley Lodge (Falls View)',
        websiteUrl: 'https://www.travelyosemite.com/lodging/yosemite-valley-lodge/',
        photosUrl: 'https://www.google.com/search?tbm=isch&q=Yosemite+Valley+Lodge+rooms+photos',
      },
    ],
  },
};

function getAccommodationLinks(cityName: string, country: string): ActivityLink[] {
  const norm = cityName.toLowerCase();
  for (const [key, rec] of Object.entries(CITY_RECOMMENDATIONS)) {
    if (norm.includes(key)) {
      return [
        {
          label: rec.hotels[0].name,
          url: rec.hotels[0].websiteUrl,
          type: 'hotel',
          provider: 'Official Website',
        },
        {
          label: `${rec.hotels[1].name} (Rates & Booking)`,
          url: rec.hotels[1].websiteUrl,
          type: 'hotel',
          provider: 'Hotel Website',
        },
        {
          label: `${rec.hotels[0].name.split('(')[0].trim()} Photo Gallery`,
          url: rec.hotels[0].photosUrl,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ];
    }
  }

  return [
    {
      label: `Top Recommended 5-Star Hotel in ${cityName}`,
      url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(cityName + ' ' + country + ' luxury hotels')}`,
      type: 'hotel',
      provider: 'Booking.com',
    },
    {
      label: `${cityName} Boutique Accommodations & Photos`,
      url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(cityName + ' ' + country + ' best hotels accommodations')}`,
      type: 'photo',
      provider: 'TripAdvisor Gallery',
    },
  ];
}

export function generateActivitiesForDay(
  destination: Destination,
  templateType: string,
  dayIndex: number
): DayActivity[] {
  const city = destination.name;
  const country = destination.country;
  const isPark = destination.tags.includes('National Park');
  const hotelLinks = getAccommodationLinks(city, country);

  if (templateType === 'arrival') {
    return [
      {
        time: '09:00',
        title: 'Arrive & Check-in',
        description: 'Settle into accommodation, freshen up, and unpack',
        icon: '🏨',
        links: [
          hotelLinks[0],
          hotelLinks[1],
          hotelLinks[2] || {
            label: `${city} Luxury Hotel Photo Tour`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' best luxury hotel rooms and suites photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '12:00',
        title: 'Local Lunch',
        description: 'Explore regional culinary specialties at top neighborhood eateries',
        icon: '🍽️',
        links: [
          {
            label: `${city} Top-Rated Restaurants & Menus`,
            url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(city + ' best local restaurants dining')}`,
            type: 'menu',
            provider: 'TripAdvisor Dining',
          },
          {
            label: `${city} Traditional Food & Dishes Photo Gallery`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' traditional cuisine food specialties photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '14:00',
        title: 'Orientation Walk & Landmarks',
        description: 'Familiarize yourself with the historic district, squares, and streets',
        icon: '🚶',
        links: [
          {
            label: `${city} Visitor Guide & Walking Routes`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' official visitor guide walking tour attractions')}`,
            type: 'website',
            provider: 'Tourism Guide',
          },
          {
            label: `High-Resolution Landmark Photos & Virtual Tour`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' top historic landmarks architecture photos')}`,
            type: 'photo',
            provider: 'Photo Tour',
          },
        ],
      },
      {
        time: '19:00',
        title: 'Welcome Dinner & Evening Views',
        description: 'First evening dining experience with scenic atmosphere',
        icon: '🌆',
        links: [
          {
            label: `Fine Dining & Skyline Restaurants in ${city}`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' top rated dinner restaurants reservations view')}`,
            type: 'website',
            provider: 'Restaurant Guide',
          },
          {
            label: `Evening Dining Atmosphere & Ambience Photos`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' best dinner restaurants ambience nightlife photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
    ];
  }

  if (templateType === 'departure') {
    return [
      {
        time: '08:00',
        title: 'Breakfast & Pack',
        description: 'Final morning preparations and relaxed breakfast',
        icon: '🧳',
        links: [
          {
            label: `${city} Artisanal Cafes & Breakfast Spots`,
            url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(city + ' best breakfast cafes brunch')}`,
            type: 'menu',
            provider: 'TripAdvisor Dining',
          },
          {
            label: `Morning Cafes & Pastries Photo Gallery`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' best breakfast cafes coffee pastries photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '10:00',
        title: 'Check-out & Luggage Storage',
        description: 'Leave accommodation and store bags for final excursions',
        icon: '👋',
        links: [
          hotelLinks[0],
          {
            label: `${city} Central Accommodations & Concierge`,
            url: `https://www.google.com/maps/search/${encodeURIComponent(city + ' luxury hotel concierge')}`,
            type: 'map',
            provider: 'Google Maps',
          },
        ],
      },
      {
        time: '11:30',
        title: 'Last-minute Sightseeing & Artisan Markets',
        description: 'Visit local artisan craft markets and specialty boutiques',
        icon: '📸',
        links: [
          {
            label: `${city} Local Artisan Markets & Gift Shops`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' best artisan markets souvenir shopping crafts')}`,
            type: 'website',
            provider: 'Shopping Guide',
          },
          {
            label: `Local Crafts & Souvenir Photo Gallery`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' traditional handicrafts souvenirs gifts photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '14:30',
        title: 'Airport / Transit Departure',
        description: 'Head to the terminal for scheduled departure flight or road trip',
        icon: '✈️',
        links: [
          {
            label: `${city} Airport & Terminal Live Flight Status`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' international airport flight departures status')}`,
            type: 'website',
            provider: 'Airport Guide',
          },
          {
            label: `Airport Terminal Lounges & Departure Guide Photos`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' airport terminal lounge gates photos')}`,
            type: 'photo',
            provider: 'Terminal Photos',
          },
        ],
      },
    ];
  }

  if (templateType === 'park' || isPark) {
    return [
      {
        time: '06:30',
        title: 'Early Sunrise Vista',
        description: 'Beat the crowds for sunrise glow across the park vistas',
        icon: '🌄',
        links: [
          {
            label: `${city} Official Park Sunrise Viewpoints`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' national park best sunrise viewpoints')}`,
            type: 'website',
            provider: 'Park Guide',
          },
          {
            label: `Spectacular Sunrise & Dawn Vista Photo Gallery`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' national park sunrise golden hour photography')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '09:00',
        title: 'Signature Trail Hiking',
        description: 'Hike iconic trails, canyon rims, waterfalls, and rock formations',
        icon: '🥾',
        links: [
          {
            label: `AllTrails ${city} Maps & Live Trail Conditions`,
            url: `https://www.alltrails.com/explore?q=${encodeURIComponent(city + ' hiking trails')}`,
            type: 'map',
            provider: 'AllTrails Official',
          },
          {
            label: `Hiking Trails & Waterfall High-Res Photos`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' hiking trails waterfalls landscape photos')}`,
            type: 'photo',
            provider: 'Photo Tour',
          },
        ],
      },
      {
        time: '13:00',
        title: 'Picnic & Scenic Overlooks',
        description: 'Relax at a designated viewpoint picnic area with panoramic vistas',
        icon: '🧺',
        links: [
          {
            label: `${city} Scenic Overlooks & Picnic Grounds Guide`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' scenic picnic areas pullouts overlooks')}`,
            type: 'website',
            provider: 'Visitor Guide',
          },
          {
            label: `Scenic Panorama & Valley Photos`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' national park scenic overlooks panorama photos')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
      {
        time: '16:30',
        title: 'Wildlife Watching & Sunset',
        description: 'Golden hour viewing for native wildlife and sunset colors',
        icon: '🦌',
        links: [
          {
            label: `${city} Wildlife Guide & Safe Viewing Guidelines`,
            url: `https://www.google.com/search?q=${encodeURIComponent(city + ' wildlife watching spots photography')}`,
            type: 'website',
            provider: 'Wildlife Guide',
          },
          {
            label: `Wildlife & Dramatic Sunset Photo Gallery`,
            url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' national park wildlife sunset photography')}`,
            type: 'photo',
            provider: 'Photo Gallery',
          },
        ],
      },
    ];
  }

  // General Exploration / City Day
  return [
    {
      time: '08:30',
      title: 'Artisan Breakfast & Coffee',
      description: 'Fuel up with regional breakfast pastries and specialty coffee',
      icon: '☕',
      links: [
        {
          label: `${city} Best Specialty Coffee & Breakfast Spots`,
          url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(city + ' best coffee breakfast cafe')}`,
          type: 'menu',
          provider: 'TripAdvisor Dining',
        },
        {
          label: `Local Cafe Culture & Brunch Photo Gallery`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' artisan coffee cafe brunch photos')}`,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ],
    },
    {
      time: '10:00',
      title: 'Morning Exploration & Top Attractions',
      description: 'Guided tour or self-guided exploration of premier landmarks',
      icon: '🗺️',
      links: [
        {
          label: `Official ${city} Tourism Guide & Attractions Pass`,
          url: `https://www.google.com/search?q=${encodeURIComponent(city + ' top attractions tickets guided tours')}`,
          type: 'website',
          provider: 'Official Tourism',
        },
        {
          label: `${city} Top Landmarks High-Res Photo Gallery`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' famous landmarks tourist sights high resolution photos')}`,
          type: 'photo',
          provider: 'Photo Tour',
        },
      ],
    },
    {
      time: '13:00',
      title: 'Lunch Break & Neighborhood Discovery',
      description: 'Dine at local bistros and explore charming side streets',
      icon: '🍜',
      links: [
        {
          label: `${city} Highly-Rated Lunch Bistros & Menus`,
          url: `https://www.tripadvisor.com/Search?q=${encodeURIComponent(city + ' lunch bistros restaurants')}`,
          type: 'menu',
          provider: 'TripAdvisor Dining',
        },
        {
          label: `Culinary Delights & Street Scene Photos`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' local lunch restaurants food photos')}`,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ],
    },
    {
      time: '15:00',
      title: 'Cultural Museums & Architecture Tour',
      description: 'World-class art galleries, historical museums, and architectural marvels',
      icon: '🎭',
      links: [
        {
          label: `${city} Premier Museums & Exhibition Tickets`,
          url: `https://www.google.com/search?q=${encodeURIComponent(city + ' best museums art galleries tickets exhibitions')}`,
          type: 'ticket',
          provider: 'Museum Guide',
        },
        {
          label: `Museum Highlights & Architecture Photo Gallery`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' museum architecture art exhibition photos')}`,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ],
    },
    {
      time: '18:00',
      title: 'Sunset Viewing at Panoramic Viewpoint',
      description: 'Golden hour panoramas across city skylines, beaches, or harbours',
      icon: '🌅',
      links: [
        {
          label: `${city} Best Sunset Viewpoints & Rooftop Lounges`,
          url: `https://www.google.com/search?q=${encodeURIComponent(city + ' best sunset spots rooftop bars viewpoints')}`,
          type: 'website',
          provider: 'Sunset Guide',
        },
        {
          label: `Golden Hour & Twilight Skyline Photo Gallery`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' sunset golden hour skyline photos')}`,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ],
    },
    {
      time: '20:00',
      title: 'Evening Dinner & Nightlife',
      description: 'Memorable dining experience followed by cultural or evening stroll',
      icon: '🍷',
      links: [
        {
          label: `${city} Top Dinner Restaurants & Table Bookings`,
          url: `https://www.google.com/search?q=${encodeURIComponent(city + ' top rated dinner restaurants reservations')}`,
          type: 'website',
          provider: 'Dining Guide',
        },
        {
          label: `Night Scene & Evening Ambience Photo Gallery`,
          url: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(city + ' night skyline restaurant ambience evening photos')}`,
          type: 'photo',
          provider: 'Photo Gallery',
        },
      ],
    },
  ];
}

function getActivityTemplate(dayIndex: number, totalDays: number, isNationalPark: boolean): string {
  if (dayIndex === 0) return 'arrival';
  if (dayIndex === totalDays - 1) return 'departure';
  if (isNationalPark) return 'park';
  return 'exploration';
}

export function generateItinerary(inputs: DestinationInput[], startDate: string, tripName: string): TripLeg[] {
  const legs: TripLeg[] = [];
  let currentDay = 1;
  const start = new Date(startDate);

  const parkKeywords = ['yosemite', 'zion', 'bryce', 'grand canyon', 'yellowstone',
    'glacier', 'joshua tree', 'death valley', 'arches', 'canyonlands', 'acadia',
    'smoky', 'olympic', 'rainier', 'park'];

  inputs.forEach((input, index) => {
    const coords = input.coordinates || getCoordinatesForCity(input.name, input.country);
    const isNationalPark = parkKeywords.some(kw => input.name.toLowerCase().includes(kw));
    const tags: string[] = [];
    if (isNationalPark) tags.push('National Park', 'Nature', 'Hiking');
    else tags.push('City', 'Culture', 'Food');
    if (input.travelMode === 'flight') tags.push('Flight');
    if (input.travelMode === 'drive') tags.push('Road Trip');

    const destination: Destination = {
      id: input.id,
      name: input.name,
      country: input.country,
      coordinates: coords,
      description: `Explore ${input.name}, ${input.country}`,
      tags,
    };

    const prevDest = index > 0 ? {
      id: inputs[index - 1].id,
      name: inputs[index - 1].name,
      country: inputs[index - 1].country,
      coordinates: inputs[index - 1].coordinates || getCoordinatesForCity(inputs[index - 1].name, inputs[index - 1].country),
      description: '',
      tags: [],
    } : undefined;

    const bookingLinks = generateBookingLinks(destination, prevDest);
    if (prevDest && input.travelMode === 'drive') {
      bookingLinks.unshift({
        label: `Driving: ${prevDest.name} → ${destination.name}`,
        url: generateDrivingLink(prevDest, destination),
        type: 'map',
        provider: 'Google Maps',
      });
    }

    const days: ItineraryDay[] = [];
    for (let d = 0; d < input.days; d++) {
      const date = new Date(start);
      date.setDate(date.getDate() + currentDay + d - 1);
      const template = getActivityTemplate(d, input.days, isNationalPark);
      days.push({
        dayNumber: currentDay + d,
        date: date.toISOString().split('T')[0],
        title: d === 0 ? `Arrive in ${input.name}` :
          d === input.days - 1 ? `Depart ${input.name}` :
            `Day in ${input.name}`,
        summary: d === 0 ? `Travel and settle into ${input.name}` :
          d === input.days - 1 ? `Final explorations before departure` :
            `Full day of activities in ${input.name}`,
        activities: generateActivitiesForDay(destination, template, d),
      });
    }

    legs.push({
      id: `leg-${index + 1}`,
      legNumber: index + 1,
      title: `${input.name}, ${input.country}`,
      destination,
      startDay: currentDay,
      endDay: currentDay + input.days - 1,
      travelMode: input.travelMode,
      flightDuration: input.flightDuration,
      days,
      bookingLinks,
      localTips: [
        `Best time to visit: check local seasonal guides`,
        `Download offline maps before arriving`,
        `Book popular restaurants and attractions in advance`,
      ],
      parkConditions: isNationalPark ? 'Check NPS website for current trail conditions and closures' : undefined,
    });

    currentDay += input.days;
  });

  return legs;
}

// Convert lat/lng to 3D sphere position
export function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

// Generate arc points between two lat/lng positions
export function generateArcPoints(
  from: Coordinates,
  to: Coordinates,
  radius: number,
  segments: number = 64,
  altitude: number = 0.3
): [number, number, number][] {
  const points: [number, number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const lat = from.lat + (to.lat - from.lat) * t;
    const lng = from.lng + (to.lng - from.lng) * t;

    // Handle crossing the date line
    let lngDiff = to.lng - from.lng;
    if (Math.abs(lngDiff) > 180) {
      lngDiff = lngDiff > 0 ? lngDiff - 360 : lngDiff + 360;
    }
    const adjustedLng = from.lng + lngDiff * t;

    // Add altitude for arc (parabolic)
    const arcHeight = Math.sin(t * Math.PI) * altitude;

    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (adjustedLng + 180) * (Math.PI / 180);
    const r = radius + arcHeight;

    const x = -(r * Math.sin(phi) * Math.cos(theta));
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    points.push([x, y, z]);
  }

  return points;
}

// Format a date string nicely
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Generate a unique ID
export function generateId(): string {
  return `dest-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// Default sample destinations for demo
export const SAMPLE_DESTINATIONS: DestinationInput[] = [
  { id: 'demo-1', name: 'San Francisco', country: 'USA', days: 3, travelMode: 'flight', flightDuration: '—' },
  { id: 'demo-2', name: 'Tokyo', country: 'Japan', days: 5, travelMode: 'flight', flightDuration: '11h 30m' },
  { id: 'demo-3', name: 'Singapore', country: 'Singapore', days: 3, travelMode: 'flight', flightDuration: '7h' },
  { id: 'demo-4', name: 'Dubai', country: 'UAE', days: 3, travelMode: 'flight', flightDuration: '7h 30m' },
  { id: 'demo-5', name: 'London', country: 'UK', days: 4, travelMode: 'flight', flightDuration: '7h' },
  { id: 'demo-6', name: 'Yosemite', country: 'USA', days: 3, travelMode: 'flight', flightDuration: '11h' },
  { id: 'demo-7', name: 'Las Vegas', country: 'USA', days: 2, travelMode: 'drive', flightDuration: '4h drive' },
  { id: 'demo-8', name: 'Zion', country: 'USA', days: 2, travelMode: 'drive', flightDuration: '2.5h drive' },
  { id: 'demo-9', name: 'Bryce Canyon', country: 'USA', days: 2, travelMode: 'drive', flightDuration: '1.5h drive' },
  { id: 'demo-10', name: 'Grand Canyon', country: 'USA', days: 3, travelMode: 'drive', flightDuration: '4h drive' },
];

// Philippines 3-destination island sample
export const PHILIPPINES_SAMPLE: DestinationInput[] = [
  { id: 'ph-1', name: 'Manila', country: 'Philippines', days: 4, travelMode: 'flight', flightDuration: '—' },
  { id: 'ph-2', name: 'Cebu', country: 'Philippines', days: 5, travelMode: 'flight', flightDuration: '1h 15m' },
  { id: 'ph-3', name: 'Boracay', country: 'Philippines', days: 5, travelMode: 'flight', flightDuration: '1h 05m' },
];

