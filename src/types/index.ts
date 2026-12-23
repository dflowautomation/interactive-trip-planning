export interface Coordinates {
  lat: number;
  lng: number;
}

export interface BookingLink {
  label: string;
  url: string;
  type: 'flight' | 'hotel' | 'car' | 'ticket' | 'park' | 'map' | 'restaurant';
  provider?: string;
}

export interface ActivityLink {
  label: string;
  url: string;
  type: 'website' | 'photo' | 'hotel' | 'menu' | 'map' | 'ticket';
  provider?: string;
}

export interface DayActivity {
  time: string;
  title: string;
  description: string;
  icon?: string;
  links: ActivityLink[];
}

export interface WeatherInfo {
  temp: string;
  condition: string;
  icon: string;
  tip?: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  coordinates: Coordinates;
  description: string;
  imageUrl?: string;
  tags: string[];
  timezone?: string;
}

export interface TripLeg {
  id: string;
  legNumber: number;
  title: string;
  destination: Destination;
  startDay: number;
  endDay: number;
  travelMode: 'flight' | 'drive' | 'train' | 'ferry';
  flightDuration?: string;
  drivingDistance?: string;
  days: ItineraryDay[];
  bookingLinks: BookingLink[];
  weather?: WeatherInfo;
  localTips?: string[];
  parkConditions?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  date: string;
  title: string;
  summary: string;
  activities: DayActivity[];
  bookingLinks?: BookingLink[];
}

export interface TripInput {
  destinations: DestinationInput[];
  startDate: string;
  tripName: string;
}

export interface DestinationInput {
  id: string;
  name: string;
  country: string;
  days: number;
  flightDuration?: string;
  travelMode: 'flight' | 'drive' | 'train' | 'ferry';
  notes?: string;
  coordinates?: Coordinates;
}

export type ViewMode = 'globe' | 'map';
export type PanelState = 'collapsed' | 'expanded' | 'full';
