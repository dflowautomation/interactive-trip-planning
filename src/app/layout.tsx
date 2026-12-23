import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0f0d",
};

export const metadata: Metadata = {
  title: "TheTripButler — Interactive 3D Trip Planner",
  description: "Plan your multi-destination journey with TheTripButler: immersive 3D globe visualization, day-by-day itineraries, and direct booking links for flights, hotels, and activities.",
  keywords: ["TheTripButler", "trip planner", "3D globe", "travel itinerary", "flight booking", "national parks", "travel planning"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-dvh flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
