'use client';

import React, { useEffect, useRef } from 'react';
import { useTripContext, makeActivityKey } from '@/context/TripContext';
import { formatDate } from '@/lib/tripData';
import {
  MapPin, Calendar, Clock, ExternalLink, Plane, Car,
  Mountain, UtensilsCrossed, Star, ChevronRight,
  Navigation, TreePine, AlertTriangle, Building2,
  Image as ImageIcon, Globe, Utensils, Ticket,
  Check, Bookmark, Download, Mail, X
} from 'lucide-react';
import { BookingLink, TripLeg, ActivityLink } from '@/types';

interface ItineraryPanelProps {
  onOpenExport?: (tab?: 'download' | 'email') => void;
  onCloseMobile?: () => void;
}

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
    flight: 'border-blue-500/35 text-blue-300 hover:bg-blue-500/15',
    hotel: 'border-purple-500/35 text-purple-300 hover:bg-purple-500/15',
    car: 'border-orange-500/35 text-orange-300 hover:bg-orange-500/15',
    ticket: 'border-green-500/35 text-green-300 hover:bg-green-500/15',
    park: 'border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15',
    map: 'border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/15',
    restaurant: 'border-red-500/35 text-red-300 hover:bg-red-500/15',
  };

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${colorMap[link.type] || 'border-border text-text-secondary hover:bg-surface-hover'}`}
    >
      {iconMap[link.type]}
      <span className="truncate max-w-[160px]">{link.label}</span>
      <ExternalLink size={10} className="opacity-60 flex-shrink-0" />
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
      className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 py-1 rounded-md text-[11px] font-medium transition-all group bg-surface/90 hover:bg-surface-hover border border-border-subtle hover:border-accent/40 text-text-secondary hover:text-text-primary shadow-sm max-w-full"
      title={`Open ${link.label}`}
    >
      {link.type === 'hotel' && (
        <Building2 size={11} className="text-emerald-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'photo' && (
        <ImageIcon size={11} className="text-amber-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'website' && (
        <Globe size={11} className="text-sky-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'menu' && (
        <Utensils size={11} className="text-rose-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'map' && (
        <Navigation size={11} className="text-purple-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      {link.type === 'ticket' && (
        <Ticket size={11} className="text-yellow-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
      )}
      <span className="truncate max-w-[180px]">{link.label}</span>
      <ExternalLink size={9} className="text-text-tertiary group-hover:text-accent ml-0.5 flex-shrink-0" />
    </a>
  );
}

function LegCard({ leg, isActive }: { leg: TripLeg; isActive: boolean }) {
  const {
    setActiveLegId, setCurrentDay, currentDay,
    isActivityPicked, togglePickedActivity,
  } = useTripContext();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActive]);

  const currentDayInLeg = currentDay >= leg.startDay && currentDay <= leg.endDay
    ? currentDay - leg.startDay
    : -1;

  // Count how many activities in this leg are picked
  const legPickedCount = leg.days.reduce((sum, day) => {
    return sum + day.activities.filter((_, idx) => isActivityPicked(makeActivityKey(leg.id, day.dayNumber, idx))).length;
  }, 0);

  return (
    <div
      ref={cardRef}
      className={`rounded-2xl border transition-all duration-300 ${
        isActive
          ? 'border-accent/45 bg-surface glow-accent'
          : 'border-border-subtle bg-surface/60 hover:border-border hover:bg-surface'
      }`}
    >
      {/* Leg header */}
      <button
        type="button"
        onClick={() => {
          setActiveLegId(leg.id);
          setCurrentDay(leg.startDay);
        }}
        className="w-full p-3.5 sm:p-4 text-left cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 ${
              isActive ? 'bg-accent text-background' : 'bg-surface-hover text-text-secondary'
            }`}>
              {leg.legNumber}
            </span>
            <div className="min-w-0">
              <h3 className={`font-semibold text-sm truncate ${isActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                {leg.destination.name}
              </h3>
              <p className="text-[11px] text-text-tertiary truncate">{leg.destination.country}</p>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="flex items-center justify-end gap-1 text-[11px] text-text-tertiary">
              {leg.travelMode === 'flight' ? <Plane size={10} /> : <Car size={10} />}
              <span>{leg.flightDuration}</span>
            </div>
            {legPickedCount > 0 && (
              <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-full bg-accent/15 text-accent text-[10px] font-semibold">
                <Check size={9} />
                {legPickedCount} picked
              </span>
            )}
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
            <span key={tag} className="px-2 py-0.5 rounded-full bg-surface-hover text-[10px] text-text-secondary">
              {tag}
            </span>
          ))}
        </div>
      </button>

      {/* Smooth Accordion expanded content when active */}
      <div className={`accordion-grid ${isActive ? 'expanded' : 'collapsed'}`}>
        <div className="accordion-inner">
          <div className="px-3.5 sm:px-4 pb-4 space-y-4">
            {/* Park conditions warning */}
            {leg.parkConditions && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-warning/10 border border-warning/25">
                <AlertTriangle size={14} className="text-warning mt-0.5 flex-shrink-0" />
                <p className="text-xs text-warning/90">{leg.parkConditions}</p>
              </div>
            )}

            {/* Daily schedule */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Daily Schedule
                </h4>
                <span className="text-[10px] text-text-tertiary">
                  Tap ✓ to curate picks
                </span>
              </div>
              <div className="space-y-1.5">
                {leg.days.map((day, idx) => {
                  const isDayActive = currentDayInLeg === idx;
                  return (
                    <div
                      key={day.dayNumber}
                      className={`rounded-xl transition-all duration-300 border ${
                        isDayActive
                          ? 'bg-accent/10 border-accent/35 shadow-sm'
                          : 'hover:bg-surface-hover border-transparent'
                      }`}
                    >
                      {/* Day Header Button */}
                      <button
                        type="button"
                        onClick={() => setCurrentDay(day.dayNumber)}
                        className="w-full min-h-[44px] text-left p-2.5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className={`text-xs font-semibold transition-colors duration-200 ${
                            isDayActive ? 'text-accent' : 'text-text-secondary'
                          }`}>
                            Day {day.dayNumber} · {formatDate(day.date)}
                          </span>
                          <ChevronRight
                            size={14}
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
                          <div className="px-2.5 sm:px-3 pb-3 pt-1.5 space-y-2.5 border-t border-border-subtle/50">
                            {day.activities.map((activity, aIdx) => {
                              const actKey = makeActivityKey(leg.id, day.dayNumber, aIdx);
                              const picked = isActivityPicked(actKey);

                              return (
                                <div
                                  key={aIdx}
                                  className={`p-2.5 rounded-xl border space-y-2 transition-all duration-200 ${
                                    picked
                                      ? 'bg-accent/12 border-accent/50 shadow-sm'
                                      : 'bg-surface/60 border-border-subtle/60 hover:border-accent/30'
                                  }`}
                                >
                                  <div className="flex items-start gap-2">
                                    {/* Curate / Pick toggle button */}
                                    <button
                                      type="button"
                                      onClick={() => togglePickedActivity(actKey)}
                                      aria-pressed={picked}
                                      aria-label={picked ? `Remove ${activity.title} from curated schedule` : `Pick ${activity.title} for curated schedule`}
                                      title={picked ? 'Picked for export (click to unpick)' : 'Pick for curated schedule'}
                                      className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                                        picked
                                          ? 'bg-accent border-accent text-background shadow-sm'
                                          : 'border-border hover:border-accent/60 bg-background/70 text-transparent hover:text-accent/50'
                                      }`}
                                    >
                                      <Check size={13} strokeWidth={3} />
                                    </button>

                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5 mb-0.5">
                                        <span className="text-accent font-mono text-[10px] font-bold flex-shrink-0">
                                          {activity.time}
                                        </span>
                                        {activity.icon && (
                                          <span className="flex-shrink-0 text-sm" aria-hidden="true">{activity.icon}</span>
                                        )}
                                        <div className="text-text-primary font-semibold text-xs leading-snug truncate">
                                          {activity.title}
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-text-secondary mt-0.5 leading-relaxed">
                                        {activity.description}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Clickable links (Websites, Photos, Accommodations) */}
                                  {activity.links && activity.links.length > 0 && (
                                    <div className="pt-1.5 border-t border-border-subtle/40">
                                      <div className="text-[10px] uppercase font-bold tracking-wider text-text-tertiary mb-1.5 flex items-center gap-1">
                                        {activity.title.toLowerCase().includes('check-in') || activity.title.toLowerCase().includes('arrive') ? (
                                          <span className="text-emerald-400">🏨 Accommodations & Photos ({activity.links.length})</span>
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
                              );
                            })}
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
                    <li key={idx} className="text-[11px] text-text-secondary flex items-start gap-1.5">
                      <span className="text-accent mt-0.5">•</span>
                      <span>{tip}</span>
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

export default function ItineraryPanel({ onOpenExport, onCloseMobile }: ItineraryPanelProps) {
  const {
    legs, activeLegId, totalDays, tripName, showSetup,
    pickedActivityKeys, clearPickedActivities,
  } = useTripContext();

  if (showSetup || legs.length === 0) return null;

  const pickedCount = pickedActivityKeys.length;

  return (
    <div className="h-full w-full flex flex-col bg-background">
      {/* Mobile sheet drag handle */}
      <div className="md:hidden flex justify-center pt-2.5 pb-1 short:hidden">
        <div className="w-10 h-1 rounded-full bg-border" />
      </div>

      {/* Header */}
      <div className="px-4 sm:px-5 pt-3 sm:pt-5 pb-3.5 border-b border-border-subtle space-y-3 flex-shrink-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-text-primary truncate">{tripName}</h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-text-tertiary">
              <span className="flex items-center gap-1">
                <MapPin size={11} />
                {legs.length} destinations
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                {totalDays} days
              </span>
              {pickedCount > 0 && (
                <span className="inline-flex items-center gap-1 text-accent font-semibold">
                  <Bookmark size={11} />
                  {pickedCount} picked
                  <button
                    type="button"
                    onClick={clearPickedActivities}
                    className="ml-1 text-[10px] underline text-text-tertiary hover:text-text-primary cursor-pointer"
                  >
                    Clear
                  </button>
                </span>
              )}
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close itinerary drawer"
              className="md:hidden short:flex min-w-[40px] min-h-[40px] rounded-xl bg-surface hover:bg-surface-hover border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors cursor-pointer flex-shrink-0"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Export & Email Curated Schedule Actions */}
        {onOpenExport && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenExport('download')}
              className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-gradient-to-r from-accent to-accent-hover text-background font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-accent/15 hover:shadow-accent/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Download size={14} aria-hidden="true" />
              <span>{pickedCount > 0 ? `Export (${pickedCount})` : 'Export Schedule'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExport('email')}
              aria-label="Send itinerary via email"
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-surface hover:bg-surface-hover border border-accent/35 text-accent font-semibold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Mail size={14} aria-hidden="true" />
              <span>Email</span>
            </button>
          </div>
        )}
      </div>

      {/* Scrollable leg list */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 pb-safe">
        {legs.map((leg) => (
          <LegCard key={leg.id} leg={leg} isActive={leg.id === activeLegId} />
        ))}
      </div>
    </div>
  );
}
