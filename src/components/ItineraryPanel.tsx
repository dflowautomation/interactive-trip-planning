'use client';

import React from 'react';
import { useTripContext } from '@/context/TripContext';
import { formatDate } from '@/lib/tripData';
import {
  MapPin, Calendar, Clock, ExternalLink, Plane, Car,
  Mountain, UtensilsCrossed, Star, ChevronRight,
  Navigation, TreePine, AlertTriangle, Building2,
  Image as ImageIcon, Globe, Utensils, Ticket
} from 'lucide-react';
import { BookingLink, TripLeg, ItineraryDay, DayActivity, ActivityLink } from '@/types';

function BookingLinkButton({ link }: { link: BookingLink }) {
  const iconMap: Record<string, React.ReactNode> = {
    flight: <Plane size={12} />,
    hotel: <Star size={12} />,
    car: <Car size={12} />,
    ticket: <Mountain size={12} />,
    park: <TreePine size={12} />,
    map: <Navigation size={12} />,
    restaurant: <UtensilsCrossed size={12} />,
  };

  const colorMap: Record<string, string> = {
    flight: 'border-blue-500/30 text-blue-400 hover:bg-blue-500/10',
    hotel: 'border-purple-500/30 text-purple-400 hover:bg-purple-500/10',
    car: 'border-orange-500/30 text-orange-400 hover:bg-orange-500/10',
    ticket: 'border-green-500/30 text-green-400 hover:bg-green-500/10',
    park: 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10',
    map: 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10',
    restaurant: 'border-red-500/30 text-red-400 hover:bg-red-500/10',
  };

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${colorMap[link.type] || 'border-border text-text-secondary hover:bg-surface-hover'}`}
    >
      {iconMap[link.type]}
      <span className="truncate max-w-[140px]">{link.label}</span>
      <ExternalLink size={10} className="opacity-50 flex-shrink-0" />
    </a>
  );
}

function ActivityLinkBadge({ link }: { link: ActivityLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium transition-all group bg-surface/80 hover:bg-surface-hover border border-border-subtle hover:border-accent/40 text-text-secondary hover:text-text-primary shadow-sm hover:scale-[1.02]"
      title={`Open ${link.label}`}
    >
      {link.type === 'hotel' && (
        <Building2 size={11} className="text-emerald-400 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'photo' && (
        <ImageIcon size={11} className="text-amber-400 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'website' && (
        <Globe size={11} className="text-sky-400 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'menu' && (
        <Utensils size={11} className="text-rose-400 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'map' && (
        <Navigation size={11} className="text-purple-400 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'ticket' && (
        <Ticket size={11} className="text-yellow-400 group-hover:scale-110 transition-transform" />
      )}
      <span className="truncate max-w-[190px]">{link.label}</span>
      <ExternalLink size={9} className="text-text-tertiary group-hover:text-accent ml-0.5 flex-shrink-0" />
    </a>
  );
}

function LegCard({ leg, isActive }: { leg: TripLeg; isActive: boolean }) {
  const { setActiveLegId, setCurrentDay, currentDay } = useTripContext();

  const currentDayInLeg = currentDay >= leg.startDay && currentDay <= leg.endDay
    ? currentDay - leg.startDay
    : -1;

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 ${
        isActive
          ? 'border-accent/40 bg-surface glow-accent'
          : 'border-border-subtle bg-surface/50 hover:border-border hover:bg-surface'
      }`}
    >
      {/* Leg header */}
      <button
        onClick={() => {
          setActiveLegId(leg.id);
          setCurrentDay(leg.startDay);
        }}
        className="w-full p-4 text-left"
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
              isActive ? 'bg-accent text-background' : 'bg-surface-hover text-text-secondary'
            }`}>
              {leg.legNumber}
            </span>
            <div>
              <h3 className={`font-semibold text-sm ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                {leg.destination.name}
              </h3>
              <p className="text-[11px] text-text-tertiary">{leg.destination.country}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-[11px] text-text-tertiary">
              {leg.travelMode === 'flight' ? <Plane size={10} /> : <Car size={10} />}
              {leg.flightDuration}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-text-tertiary">
          <span className="flex items-center gap-1">
            <Calendar size={10} />
            Day {leg.startDay}–{leg.endDay}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={10} />
            {leg.endDay - leg.startDay + 1} days
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {leg.destination.tags.map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded-full bg-surface-hover text-[10px] text-text-tertiary">
              {tag}
            </span>
          ))}
        </div>
      </button>

      {/* Smooth Accordion expanded content when active */}
      <div className={`accordion-grid ${isActive ? 'expanded' : 'collapsed'}`}>
        <div className="accordion-inner">
          <div className="px-4 pb-4 space-y-4">
            {/* Park conditions warning */}
            {leg.parkConditions && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-warning/10 border border-warning/20">
                <AlertTriangle size={14} className="text-warning mt-0.5 flex-shrink-0" />
                <p className="text-xs text-warning/80">{leg.parkConditions}</p>
              </div>
            )}

            {/* Daily schedule */}
            <div>
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                Daily Schedule
              </h4>
              <div className="space-y-1">
                {leg.days.map((day, idx) => {
                  const isDayActive = currentDayInLeg === idx;
                  return (
                    <div
                      key={day.dayNumber}
                      className={`rounded-xl transition-all duration-300 border ${
                        isDayActive
                          ? 'bg-accent/10 border-accent/30 shadow-sm'
                          : 'hover:bg-surface-hover border-transparent'
                      }`}
                    >
                      {/* Day Header Button */}
                      <button
                        onClick={() => setCurrentDay(day.dayNumber)}
                        className="w-full text-left p-2.5 focus:outline-none cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-semibold transition-colors duration-200 ${
                            isDayActive ? 'text-accent' : 'text-text-secondary'
                          }`}>
                            Day {day.dayNumber} · {formatDate(day.date)}
                          </span>
                          <ChevronRight
                            size={12}
                            className={`text-text-tertiary transition-transform duration-300 ${
                              isDayActive ? 'rotate-90 text-accent' : ''
                            }`}
                          />
                        </div>
                        <p className="text-[11px] text-text-tertiary">{day.title}</p>
                      </button>

                      {/* Smooth Accordion for activities */}
                      <div className={`accordion-grid ${isDayActive ? 'expanded' : 'collapsed'}`}>
                        <div className="accordion-inner">
                          <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-border-subtle/40">
                            {day.activities.map((activity, aIdx) => (
                              <div
                                key={aIdx}
                                className="p-2.5 rounded-lg bg-surface/50 border border-border-subtle/50 space-y-2 hover:border-accent/30 transition-all duration-200 hover:shadow-md"
                              >
                                <div className="flex items-start gap-2">
                                  <span className="text-accent font-mono text-[10px] font-bold pt-0.5 flex-shrink-0">
                                    {activity.time}
                                  </span>
                                  <span className="flex-shrink-0 text-sm">{activity.icon}</span>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-text-primary font-semibold text-xs leading-snug">
                                      {activity.title}
                                    </div>
                                    <p className="text-[11px] text-text-tertiary mt-0.5 leading-relaxed">
                                      {activity.description}
                                    </p>
                                  </div>
                                </div>

                                {/* Clickable links (Websites, Photos, Accommodations) */}
                                {activity.links && activity.links.length > 0 && (
                                  <div className="pt-1 border-t border-border-subtle/30">
                                    <div className="text-[9px] uppercase font-bold tracking-wider text-text-tertiary mb-1 flex items-center gap-1">
                                      {activity.title.toLowerCase().includes('check-in') || activity.title.toLowerCase().includes('arrive') ? (
                                        <span className="text-emerald-400">🏨 Recommended Accommodations & Photos ({activity.links.length})</span>
                                      ) : (
                                        <span>Links & Photos ({activity.links.length})</span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {activity.links.map((link, lIdx) => (
                                        <ActivityLinkBadge key={lIdx} link={link} />
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Local tips */}
            {leg.localTips && leg.localTips.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                  💡 Local Tips
                </h4>
                <ul className="space-y-1">
                  {leg.localTips.map((tip, idx) => (
                    <li key={idx} className="text-[11px] text-text-tertiary flex items-start gap-1.5">
                      <span className="text-accent mt-0.5">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Booking links */}
            <div>
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">
                🔗 Book & Explore
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {leg.bookingLinks.map((link, idx) => (
                  <BookingLinkButton key={idx} link={link} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ItineraryPanel() {
  const { legs, activeLegId, panelState, totalDays, tripName, showSetup } = useTripContext();

  if (showSetup || legs.length === 0) return null;

  return (
    <div className={`h-full flex flex-col transition-all duration-300 ${
      panelState === 'collapsed' ? 'w-0 opacity-0' : 'w-full opacity-100'
    }`}>
      {/* Header */}
      <div className="p-5 border-b border-border-subtle">
        <h2 className="text-lg font-bold text-text-primary">{tripName}</h2>
        <div className="flex items-center gap-3 mt-1 text-xs text-text-tertiary">
          <span className="flex items-center gap-1">
            <MapPin size={11} />
            {legs.length} destinations
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={11} />
            {totalDays} days
          </span>
        </div>
      </div>

      {/* Scrollable leg list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {legs.map((leg) => (
          <LegCard key={leg.id} leg={leg} isActive={leg.id === activeLegId} />
        ))}
      </div>
    </div>
  );
}
