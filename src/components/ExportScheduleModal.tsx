'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Download,
  Mail,
  Calendar,
  FileText,
  Printer,
  Copy,
  Check,
  Send,
  ExternalLink,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useTripContext } from '@/context/TripContext';
import { TripLeg } from '@/types';
import {
  CuratedSchedulePayload,
  ExportScope,
  downloadICS,
  downloadMarkdown,
  filterCuratedLegs,
  generatePlainTextEmail,
  getScheduleStats,
  printSchedule,
} from '@/lib/itineraryExport';

export interface ExportScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Optional set or array of picked activity keys using `${legId}:${dayNumber}:${activityIndex}`.
   * When provided and non-empty, enables toggling between "Picked Only" and "Full Schedule".
   */
  pickedActivityKeys?: Set<string> | string[];
  /** Initial active tab. Defaults to 'download'. */
  initialTab?: 'download' | 'email';
  /** Optional overrides if used outside or independently of TripContext state. */
  tripName?: string;
  startDate?: string;
  legs?: TripLeg[];
}

interface EmailApiResponse {
  delivered?: boolean;
  mode?: 'resend' | 'gmail_compose';
  senderEmail?: string;
  message?: string;
  gmailUrl?: string;
  gmailRichComposeUrl?: string;
  subject?: string;
  plainText?: string;
  html?: string;
  error?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ExportScheduleModal(props: ExportScheduleModalProps) {
  return (
    <AnimatePresence>
      {props.isOpen && <ExportScheduleModalContent {...props} />}
    </AnimatePresence>
  );
}

function ExportScheduleModalContent({
  onClose,
  pickedActivityKeys,
  initialTab = 'download',
  tripName: tripNameProp,
  startDate: startDateProp,
  legs: legsProp,
}: ExportScheduleModalProps) {
  const ctx = useTripContext();
  const tripName = tripNameProp ?? ctx.tripName;
  const startDate = startDateProp ?? ctx.startDate;
  const allLegs = legsProp ?? ctx.legs;

  const pickedCount = useMemo(() => {
    if (!pickedActivityKeys) return 0;
    return pickedActivityKeys instanceof Set
      ? pickedActivityKeys.size
      : pickedActivityKeys.length;
  }, [pickedActivityKeys]);

  const totalActivitiesCount = useMemo(() => {
    return allLegs.reduce(
      (sum, leg) =>
        sum + leg.days.reduce((dSum, day) => dSum + day.activities.length, 0),
      0
    );
  }, [allLegs]);

  const hasPartialPicks =
    pickedCount > 0 && pickedCount < totalActivitiesCount;

  const [activeTab, setActiveTab] = useState<'download' | 'email'>(initialTab);
  const [scope, setScope] = useState<ExportScope>(
    hasPartialPicks ? 'picked' : 'full'
  );

  // Download feedback states
  const [recentAction, setRecentAction] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedRichEmail, setCopiedRichEmail] = useState(false);
  const [showHtmlPreview, setShowHtmlPreview] = useState(false);

  // Email form states
  const [email, setEmail] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [emailResult, setEmailResult] = useState<EmailApiResponse | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Escape key & scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [onClose]);

  const activeLegs = useMemo(
    () => filterCuratedLegs(allLegs, pickedActivityKeys, scope),
    [allLegs, pickedActivityKeys, scope]
  );

  const stats = useMemo(
    () => getScheduleStats(allLegs, pickedActivityKeys, scope),
    [allLegs, pickedActivityKeys, scope]
  );

  const exportPayload: CuratedSchedulePayload = useMemo(
    () => ({
      tripName: tripName || 'My Curated Trip',
      startDate,
      legs: activeLegs,
      scope,
      pickedCount,
      totalActivitiesCount,
      personalNote: personalNote.trim() || undefined,
    }),
    [
      tripName,
      startDate,
      activeLegs,
      scope,
      pickedCount,
      totalActivitiesCount,
      personalNote,
    ]
  );

  const flashAction = (label: string) => {
    setRecentAction(label);
    window.setTimeout(() => {
      setRecentAction((curr) => (curr === label ? null : curr));
    }, 2600);
  };

  const handleDownloadICS = () => {
    if (activeLegs.length === 0) return;
    downloadICS(exportPayload);
    flashAction('ics');
  };

  const handleDownloadMarkdown = () => {
    if (activeLegs.length === 0) return;
    downloadMarkdown(exportPayload);
    flashAction('md');
  };

  const handlePrintPdf = () => {
    if (activeLegs.length === 0) return;
    printSchedule(exportPayload);
    flashAction('print');
  };

  const handleCopySummary = async (customText?: string) => {
    if (activeLegs.length === 0 && !customText) return;
    const textToCopy =
      customText ?? generatePlainTextEmail(exportPayload).text;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSummary(true);
    flashAction('copy');
    window.setTimeout(() => setCopiedSummary(false), 2400);
  };

  const handleCopyRichEmailAndOpenGmail = async (
    htmlContent?: string,
    plainText?: string,
    composeUrl?: string
  ) => {
    const html = htmlContent || '';
    const text = plainText || generatePlainTextEmail(exportPayload).text;

    try {
      if (html && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
      } else {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      await handleCopySummary(text);
    }

    setCopiedRichEmail(true);
    window.setTimeout(() => setCopiedRichEmail(false), 3800);

    if (composeUrl) {
      window.open(composeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailResult(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    if (activeLegs.length === 0) {
      setEmailError('No schedule items are selected to send.');
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch('/api/send-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: trimmedEmail,
          tripName: exportPayload.tripName,
          startDate: exportPayload.startDate,
          legs: activeLegs,
          scope,
          personalNote: personalNote.trim() || undefined,
        }),
      });

      const data = (await response.json()) as EmailApiResponse;
      if (!response.ok) {
        setEmailError(data.error || 'Could not send email. Please check your details.');
        return;
      }

      setEmailResult(data);
    } catch {
      setEmailError('Network error while contacting the server. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal / Mobile Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative z-10 w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col glass-strong glow-accent rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl"
          >
            {/* Mobile drag handle indicator */}
            <div className="flex justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-border" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-4 sm:pt-5 border-b border-border-subtle">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                  <Sparkles size={12} />
                  <span>Share &amp; Export</span>
                </div>
                <h2
                  id="export-modal-title"
                  className="text-lg sm:text-xl font-bold text-text-primary truncate mt-0.5"
                >
                  {tripName || 'Curated Schedule'}
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close export modal"
                className="flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-text-secondary hover:text-text-primary hover:bg-surface-hover border border-transparent hover:border-border-subtle transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
              {/* Concise Schedule Summary */}
              <div className="rounded-xl bg-surface/80 border border-border-subtle p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-text-primary min-w-0">
                    <MapPin size={13} className="text-accent flex-shrink-0" />
                    <span className="truncate">{stats.destinationsSummary}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/15 text-accent text-[11px] font-semibold">
                    {stats.activityCount} {stats.activityCount === 1 ? 'activity' : 'activities'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={12} className="text-text-tertiary" />
                    {stats.dateRangeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={12} className="text-text-tertiary" />
                    {stats.dayCount} {stats.dayCount === 1 ? 'day' : 'days'} · {stats.destinationCount}{' '}
                    {stats.destinationCount === 1 ? 'stop' : 'stops'}
                  </span>
                </div>

                {/* Scope Toggle when user has picked a subset of activities */}
                {hasPartialPicks && (
                  <div className="pt-2 border-t border-border-subtle/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-text-secondary">
                      Export scope
                    </span>
                    <div
                      className="inline-grid grid-cols-2 p-1 rounded-xl bg-background/80 border border-border-subtle"
                      role="radiogroup"
                      aria-label="Schedule export scope"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={scope === 'picked'}
                        onClick={() => setScope('picked')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          scope === 'picked'
                            ? 'bg-accent text-on-accent shadow-sm'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        Picked ({pickedCount})
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={scope === 'full'}
                        onClick={() => setScope('full')}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          scope === 'full'
                            ? 'bg-accent text-on-accent shadow-sm'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        Full ({totalActivitiesCount})
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Tab Switcher */}
              <div
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-background/70 border border-border-subtle"
                role="tablist"
                aria-label="Export or email options"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'download'}
                  onClick={() => setActiveTab('download')}
                  className={`min-h-[44px] flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'download'
                      ? 'bg-surface-active text-accent border border-accent/30 shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface/60'
                  }`}
                >
                  <Download size={16} />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'email'}
                  onClick={() => setActiveTab('email')}
                  className={`min-h-[44px] flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'email'
                      ? 'bg-surface-active text-accent border border-accent/30 shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface/60'
                  }`}
                >
                  <Mail size={16} />
                  <span>Send to Email</span>
                </button>
              </div>

              {/* Empty state safeguard */}
              {activeLegs.length === 0 ? (
                <div className="rounded-xl border border-border-subtle bg-surface/60 p-6 text-center space-y-2">
                  <AlertCircle size={24} className="mx-auto text-warning" />
                  <p className="text-sm font-medium text-text-primary">
                    No activities in this selection
                  </p>
                  <p className="text-xs text-text-secondary">
                    Generate a trip or switch to the full schedule to export your itinerary.
                  </p>
                </div>
              ) : activeTab === 'download' ? (
                /* Download Options Panel */
                <div role="tabpanel" aria-label="Download options" className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Calendar .ics */}
                    <button
                      type="button"
                      onClick={handleDownloadICS}
                      className="group min-h-[72px] p-3.5 rounded-xl border border-border-subtle bg-surface/70 hover:bg-surface-hover hover:border-accent/40 text-left transition-all flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        {recentAction === 'ics' ? (
                          <Check size={18} />
                        ) : (
                          <Calendar size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                          <span>Calendar (.ics)</span>
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {recentAction === 'ics'
                            ? 'Downloaded .ics file!'
                            : 'Apple, Google & Outlook events'}
                        </p>
                      </div>
                    </button>

                    {/* Markdown .md */}
                    <button
                      type="button"
                      onClick={handleDownloadMarkdown}
                      className="group min-h-[72px] p-3.5 rounded-xl border border-border-subtle bg-surface/70 hover:bg-surface-hover hover:border-accent/40 text-left transition-all flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        {recentAction === 'md' ? (
                          <Check size={18} />
                        ) : (
                          <FileText size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-text-primary">
                          Markdown (.md)
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {recentAction === 'md'
                            ? 'Downloaded .md file!'
                            : 'Great for Notion, Obsidian & notes'}
                        </p>
                      </div>
                    </button>

                    {/* Print / PDF */}
                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="group min-h-[72px] p-3.5 rounded-xl border border-border-subtle bg-surface/70 hover:bg-surface-hover hover:border-accent/40 text-left transition-all flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-accent-warm/15 text-accent-warm flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        {recentAction === 'print' ? (
                          <Check size={18} />
                        ) : (
                          <Printer size={18} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-text-primary">
                          Print / Save PDF
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {recentAction === 'print'
                            ? 'Opened printable sheet!'
                            : 'Clean printable itinerary layout'}
                        </p>
                      </div>
                    </button>

                    {/* Copy Summary */}
                    <button
                      type="button"
                      onClick={() => handleCopySummary()}
                      className="group min-h-[72px] p-3.5 rounded-xl border border-border-subtle bg-surface/70 hover:bg-surface-hover hover:border-accent/40 text-left transition-all flex items-start gap-3 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        {copiedSummary ? <Check size={18} /> : <Copy size={18} />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-text-primary">
                          {copiedSummary ? 'Copied to Clipboard' : 'Copy Summary'}
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {copiedSummary
                            ? 'Ready to paste anywhere!'
                            : 'Plain-text schedule for chat or docs'}
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Quick preview of included stops */}
                  <div className="rounded-xl bg-background/50 border border-border-subtle/70 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary mb-2">
                      Included Stops
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeLegs.map((leg) => (
                        <span
                          key={leg.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-xs text-text-secondary"
                        >
                          <span className="w-4 h-4 rounded-full bg-accent/20 text-accent text-[10px] font-bold flex items-center justify-center">
                            {leg.legNumber}
                          </span>
                          <span>{leg.destination.name}</span>
                          <span className="text-text-tertiary">
                            ({leg.days.length}d)
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Send to Email Panel */
                <div role="tabpanel" aria-label="Send schedule to email" className="space-y-4">
                  <div className="rounded-xl bg-surface border border-border-subtle px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-text-secondary">Sender Gmail:</span>
                    <span className="font-mono font-semibold text-accent truncate">
                      donatello0214@gmail.com
                    </span>
                  </div>

                  <form onSubmit={handleSendEmail} className="space-y-3.5" noValidate>
                    <div>
                      <label
                        htmlFor="export-recipient-email"
                        className="block text-xs font-semibold text-text-secondary mb-1.5"
                      >
                        Recipient Email
                      </label>
                      <input
                        id="export-recipient-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) setEmailError(null);
                        }}
                        placeholder="traveler@example.com"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-background/80 border border-border text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="export-personal-note"
                        className="block text-xs font-semibold text-text-secondary mb-1.5"
                      >
                        Personal Note <span className="text-text-tertiary font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="export-personal-note"
                        rows={2}
                        maxLength={1000}
                        value={personalNote}
                        onChange={(e) => setPersonalNote(e.target.value)}
                        placeholder="Add flight reminders, packing notes, or a message for your travel companions..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-background/80 border border-border text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all resize-none"
                      />
                    </div>

                    {emailError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-xs text-danger"
                      >
                        <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                        <span>{emailError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSending}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                    >
                      {isSending ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Preparing &amp; Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          <span>Send Curated Schedule</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Success banner (Resend delivered) */}
                  {emailResult?.delivered && (
                    <div
                      role="status"
                      className="rounded-xl bg-success/10 border border-success/30 p-3.5 flex items-start gap-2.5"
                    >
                      <CheckCircle2 size={18} className="text-success flex-shrink-0 mt-0.5" />
                      <div className="text-xs text-text-primary space-y-1">
                        <p className="font-semibold text-success">Schedule Sent!</p>
                        <p className="text-text-secondary">
                          {emailResult.message || `Sent to ${email}.`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Gmail Compose Card with Rich Photo HTML + Lively Emojis (never opens Outlook) */}
                  {emailResult && !emailResult.delivered && (
                    <div
                      role="status"
                      className="rounded-xl bg-surface/90 border border-accent/40 p-4 space-y-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <Mail size={18} className="text-accent flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-text-primary">
                            ✨ Send Visual Itinerary via Gmail ({emailResult.senderEmail || 'donatello0214@gmail.com'})
                          </p>
                          <p className="text-xs text-text-secondary leading-relaxed">
                            {emailResult.message}
                          </p>
                        </div>
                      </div>

                      {/* Primary Action: Copy Rich HTML (with Photos & Cards) + Open Gmail */}
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyRichEmailAndOpenGmail(
                            emailResult.html,
                            emailResult.plainText,
                            emailResult.gmailRichComposeUrl || emailResult.gmailUrl
                          )
                        }
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                      >
                        {copiedRichEmail ? (
                          <>
                            <Check size={15} />
                            <span>Copied Visual Email! Press Ctrl+V in Gmail</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={15} />
                            <span>Copy Rich Email (Photos + Emojis) &amp; Open Gmail</span>
                            <ExternalLink size={13} />
                          </>
                        )}
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {emailResult.gmailUrl && (
                          <a
                            href={emailResult.gmailUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] px-3 py-2 rounded-xl bg-surface-hover hover:bg-surface-active border border-border text-text-primary font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <ExternalLink size={13} />
                            <span>Quick Text + Emojis in Gmail</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowHtmlPreview((v) => !v)}
                          className="min-h-[40px] px-3 py-2 rounded-xl bg-surface-hover hover:bg-surface-active border border-border text-text-primary font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Mail size={13} />
                          <span>{showHtmlPreview ? 'Hide Email Preview' : 'Preview Photo Email'}</span>
                        </button>
                      </div>

                      {showHtmlPreview && emailResult.html && (
                        <div className="rounded-xl overflow-hidden border border-border bg-white">
                          <iframe
                            title="Visual Itinerary Email Preview"
                            srcDoc={emailResult.html}
                            sandbox="allow-same-origin"
                            className="w-full h-72 border-0"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="px-5 py-3 border-t border-border-subtle bg-surface/40 flex items-center justify-between text-[11px] text-text-tertiary pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <span>Works offline for .ics, .md &amp; PDF</span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[36px] px-3 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
  );
}
