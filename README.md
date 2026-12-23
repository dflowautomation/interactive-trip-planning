# Interactive Trip Planning

An interactive 3D trip planner built with **Next.js 16**, **React 19**, **Three.js (React Three Fiber)**, **Leaflet**, and **Tailwind CSS v4**. Plan multi-stop journeys on a 3D globe, zoom into satellite city views, scrub day-by-day timelines, curate your favorite activities, and export or email your schedule.

## Features

- **3D Interactive Globe & Route Visualization**: Explore multi-destination routes with animated arcs, interactive city markers, and smooth camera transitions (`Globe3D`).
- **Satellite City View**: Drill into individual stops with Leaflet satellite imagery, a toggleable Hybrid Labels layer, POI search, and place detail cards (`SatelliteCityView`).
- **Multi-Stop Trip Setup**: Configure trip name, start date, and ordered destinations with quick-add presets, reordering, and keyboard/touch-accessible controls (`SetupForm`).
- **Interactive Timeline Scrubber**: Scrub across days and legs with segment tooltips, `Day X / Y` tracking, and automatic itinerary scrolling (`TimelineScrubber`).
- **Curated Schedule Picking**: Toggle individual activities in `ItineraryPanel` to build a curated subset of picks, complete with a live picked counter and quick clear action.
- **Download & Email Curated Schedules**: Open the **Export / Email** modal from the itinerary panel or floating HUD to export either **Picked** activities or the **Full** itinerary:
  - **Calendar (`.ics`)** — RFC 5545 iCalendar events ready for Google Calendar, Apple Calendar, or Outlook.
  - **Markdown (`.md`)** — Clean formatted itinerary file.
  - **Print / Save as PDF** — Styled print layout.
  - **Copy to Clipboard** — One-click formatted text summary.
  - **Send to Email** — Direct email delivery via `POST /api/send-itinerary` (powered by Resend when configured) with a graceful `mailto:` + copy fallback when no server email key is set.
- **Responsive Mobile & Tablet Layouts (Portrait & Landscape)**:
  - **Desktop & Tablet**: Balanced split layout with collapsible itinerary sidebar.
  - **Mobile Portrait**: Full-bleed globe by default with a slide-up bottom sheet for the itinerary and touch-friendly controls.
  - **Mobile Landscape (`max-height: 500px`)**: Compact horizontal HUD dock, compact timeline scrubber, and a right-side overlay drawer with full-bleed globe when collapsed.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, Lucide React
- **3D & Mapping**: Three.js, `@react-three/fiber`, `@react-three/drei`, Leaflet

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Available scripts:**

   ```bash
   npm run dev    # Start local dev server
   npm run build  # Build for production
   npm run start  # Start production server
   npm run lint   # Run ESLint
   ```

## Optional: Direct Email Delivery Setup

The **Send to Email** tab in the Export modal works out of the box using a `mailto:` client fallback and one-click clipboard copy. To enable direct server-side email delivery via [Resend](https://resend.com), add the following to `.env.local`:

```env
RESEND_API_KEY=re_your_api_key_here
# Optional: custom verified sender address (defaults to "Trip Planner <onboarding@resend.dev>")
RESEND_FROM_EMAIL="Trip Planner <trips@yourdomain.com>"
```

Restart the dev server after updating `.env.local`.

## Project Structure

```text
src/
├── app/
│   ├── api/send-itinerary/route.ts   # Email delivery API (Resend + mailto fallback)
│   ├── globals.css                   # Theme tokens, short-viewport & safe-area utilities
│   ├── layout.tsx                    # Root layout & viewport configuration
│   └── page.tsx                      # Main responsive workspace & panel orchestration
├── components/
│   ├── AnimatedDestinationBackdrop.tsx
│   ├── ExportScheduleModal.tsx       # Download (.ics/.md/PDF/copy) & Email modal
│   ├── Globe3D.tsx                   # 3D interactive globe & HUD controls
│   ├── ItineraryPanel.tsx            # Day-by-day itinerary & activity pick toggles
│   ├── SatelliteCityView.tsx         # Leaflet satellite/hybrid map & POI search
│   ├── SetupForm.tsx                 # Multi-stop trip setup & quick-add presets
│   └── TimelineScrubber.tsx          # Interactive day/leg timeline bar
├── context/
│   └── TripContext.tsx               # Trip state, navigation, and curated activity picks
├── lib/
│   ├── countryData.json
│   ├── geocoding.ts
│   ├── itineraryExport.ts            # ICS, Markdown, Print HTML, and Email generators
│   └── tripData.ts
└── types/
    └── index.ts
```
