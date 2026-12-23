import { NextResponse } from 'next/server';

interface GeoIpResponse {
  city: string;
  country: string;
  lat: number;
  lng: number;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  // Primary: ipwho.is (no API key required, returns accurate city/country/coords)
  const ipwho = await fetchJsonWithTimeout('https://ipwho.is/');
  if (
    ipwho &&
    ipwho.success !== false &&
    typeof ipwho.latitude === 'number' &&
    typeof ipwho.longitude === 'number'
  ) {
    const payload: GeoIpResponse = {
      city: typeof ipwho.city === 'string' && ipwho.city.trim() ? ipwho.city.trim() : 'Current Location',
      country: typeof ipwho.country === 'string' ? ipwho.country.trim() : '',
      lat: +ipwho.latitude.toFixed(4),
      lng: +ipwho.longitude.toFixed(4),
    };
    return NextResponse.json(payload);
  }

  // Fallback: ipapi.co
  const ipapi = await fetchJsonWithTimeout('https://ipapi.co/json/');
  if (
    ipapi &&
    !ipapi.error &&
    typeof ipapi.latitude === 'number' &&
    typeof ipapi.longitude === 'number'
  ) {
    const payload: GeoIpResponse = {
      city: typeof ipapi.city === 'string' && ipapi.city.trim() ? ipapi.city.trim() : 'Current Location',
      country: typeof ipapi.country_name === 'string' ? ipapi.country_name.trim() : '',
      lat: +ipapi.latitude.toFixed(4),
      lng: +ipapi.longitude.toFixed(4),
    };
    return NextResponse.json(payload);
  }

  return NextResponse.json({ error: 'Unable to determine location' }, { status: 503 });
}
