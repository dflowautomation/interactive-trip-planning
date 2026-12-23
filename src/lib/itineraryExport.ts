import { TripLeg, ItineraryDay, DayActivity } from '@/types';

export type ExportScope = 'picked' | 'full';

export interface CuratedSchedulePayload {
  tripName: string;
  startDate?: string;
  legs: TripLeg[];
  scope?: ExportScope;
  pickedCount?: number;
  totalActivitiesCount?: number;
  personalNote?: string;
}

export interface ScheduleStats {
  destinationCount: number;
  dayCount: number;
  activityCount: number;
  totalActivityCount: number;
  dateRangeLabel: string;
  destinationsSummary: string;
}

/**
 * Canonical key for identifying a specific activity across legs and days.
 * Shared convention for picked/curated schedule selection.
 */
export function getActivityKey(
  legId: string,
  dayNumber: number,
  activityIndex: number
): string {
  return `${legId}:${dayNumber}:${activityIndex}`;
}

function normalizePickedSet(
  pickedKeys?: Set<string> | string[] | null
): Set<string> {
  if (!pickedKeys) return new Set<string>();
  return pickedKeys instanceof Set ? pickedKeys : new Set(pickedKeys);
}

/**
 * Counts all activities across all legs.
 */
export function countTotalActivities(legs: TripLeg[]): number {
  let total = 0;
  for (const leg of legs) {
    for (const day of leg.days) {
      total += day.activities.length;
    }
  }
  return total;
}

/**
 * Filters legs/days/activities according to the chosen scope ('picked' vs 'full').
 * When scope is 'picked' and pickedKeys is non-empty, only matching activities are kept,
 * and empty days/legs are pruned.
 */
export function filterCuratedLegs(
  legs: TripLeg[],
  pickedKeys?: Set<string> | string[] | null,
  scope: ExportScope = 'full'
): TripLeg[] {
  const pickedSet = normalizePickedSet(pickedKeys);
  if (scope !== 'picked' || pickedSet.size === 0) {
    return legs;
  }

  const filteredLegs: TripLeg[] = [];
  for (const leg of legs) {
    const filteredDays: ItineraryDay[] = [];
    for (const day of leg.days) {
      const filteredActivities = day.activities.filter((_, idx) =>
        pickedSet.has(getActivityKey(leg.id, day.dayNumber, idx))
      );
      if (filteredActivities.length > 0) {
        filteredDays.push({
          ...day,
          activities: filteredActivities,
        });
      }
    }
    if (filteredDays.length > 0) {
      filteredLegs.push({
        ...leg,
        days: filteredDays,
      });
    }
  }
  return filteredLegs;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Computes summary statistics for the active export scope.
 */
export function getScheduleStats(
  legs: TripLeg[],
  pickedKeys?: Set<string> | string[] | null,
  scope: ExportScope = 'full'
): ScheduleStats {
  const totalActivityCount = countTotalActivities(legs);
  const activeLegs = filterCuratedLegs(legs, pickedKeys, scope);

  const dates: string[] = [];
  let dayCount = 0;
  let activityCount = 0;

  for (const leg of activeLegs) {
    for (const day of leg.days) {
      dayCount += 1;
      activityCount += day.activities.length;
      if (day.date) dates.push(day.date);
    }
  }

  dates.sort();
  let dateRangeLabel = `${dayCount} ${dayCount === 1 ? 'day' : 'days'}`;
  if (dates.length === 1) {
    dateRangeLabel = formatShortDate(dates[0]);
  } else if (dates.length > 1) {
    dateRangeLabel = `${formatShortDate(dates[0])} – ${formatShortDate(dates[dates.length - 1])}`;
  }

  const destNames = activeLegs.map((l) => l.destination.name).filter(Boolean);
  let destinationsSummary = 'No destinations';
  if (destNames.length === 1) {
    destinationsSummary = destNames[0];
  } else if (destNames.length <= 3) {
    destinationsSummary = destNames.join(' → ');
  } else if (destNames.length > 3) {
    destinationsSummary = `${destNames[0]} → ${destNames[1]} + ${destNames.length - 2} more`;
  }

  return {
    destinationCount: activeLegs.length,
    dayCount,
    activityCount,
    totalActivityCount,
    dateRangeLabel,
    destinationsSummary,
  };
}

/**
 * Produces a filesystem-safe filename slug.
 */
export function slugifyFilename(name: string, fallback = 'trip-schedule'): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || fallback;
}

// ============================================================================
// RFC 5545 iCalendar (.ics) Export
// ============================================================================

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Folds an iCalendar content line to <= 75 UTF-8 octets per RFC 5545 Section 3.1,
 * never splitting multi-byte UTF-8 characters.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const maxBytes = 75;
  if (encoder.encode(line).length <= maxBytes) {
    return line;
  }

  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = maxBytes;

  for (const char of line) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > limit && current.length > 0) {
      parts.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
      limit = maxBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current.length > 0) {
    parts.push(current);
  }
  return parts.join('\r\n');
}

function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 9 * 60;
  const trimmed = timeStr.trim();

  // Handle 12-hour format like "2:30 PM"
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1], 10);
    const minutes = parseInt(ampmMatch[2], 10);
    const period = ampmMatch[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  // Handle 24-hour format like "08:30" or "14:00"
  const hhmmMatch = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (hhmmMatch) {
    const hours = Math.min(23, Math.max(0, parseInt(hhmmMatch[1], 10)));
    const minutes = Math.min(59, Math.max(0, parseInt(hhmmMatch[2], 10)));
    return hours * 60 + minutes;
  }

  return 9 * 60;
}

function formatIcsLocalDateTime(dateStr: string, totalMinutes: number): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const clampedMinutes = Math.min(23 * 60 + 59, Math.max(0, totalMinutes));
  const hours = String(Math.floor(clampedMinutes / 60)).padStart(2, '0');
  const mins = String(clampedMinutes % 60).padStart(2, '0');
  return `${cleanDate}T${hours}${mins}00`;
}

function formatIcsUtcStamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function nextDateString(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr.replace(/-/g, '');
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString().slice(0, 10).replace(/-/g, '');
}

/**
 * Generates an RFC 5545 compliant .ics iCalendar string with VEVENTs per activity/day.
 */
export function generateICS(payload: CuratedSchedulePayload): string {
  const nowStamp = formatIcsUtcStamp(new Date());
  const calName = payload.tripName.trim() || 'Curated Trip Schedule';
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Interactive Trip Planner//Curated Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
  ];

  const slug = slugifyFilename(calName);

  for (const leg of payload.legs) {
    const location = leg.destination.country
      ? `${leg.destination.name}, ${leg.destination.country}`
      : leg.destination.name;

    for (const day of leg.days) {
      const dateStr = day.date || payload.startDate || new Date().toISOString().slice(0, 10);

      if (day.activities.length === 0) {
        const cleanDate = dateStr.replace(/-/g, '');
        const endDate = nextDateString(dateStr);
        lines.push(
          'BEGIN:VEVENT',
          `UID:${slug}-leg${leg.legNumber}-day${day.dayNumber}@trip-planner.local`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART;VALUE=DATE:${cleanDate}`,
          `DTEND;VALUE=DATE:${endDate}`,
          `SUMMARY:${escapeIcsText(`Day ${day.dayNumber}: ${day.title} (${leg.destination.name})`)}`,
          `LOCATION:${escapeIcsText(location)}`,
          `DESCRIPTION:${escapeIcsText(day.summary || `Explore ${location}`)}`,
          'END:VEVENT'
        );
        continue;
      }

      day.activities.forEach((activity: DayActivity, idx: number) => {
        const startMins = parseTimeToMinutes(activity.time);
        const nextAct = day.activities[idx + 1];
        let endMins = startMins + 90;
        if (nextAct) {
          const nextStart = parseTimeToMinutes(nextAct.time);
          if (nextStart > startMins && nextStart - startMins <= 180) {
            endMins = nextStart;
          }
        }
        if (endMins > 23 * 60 + 55) {
          endMins = 23 * 60 + 55;
        }

        const descParts: string[] = [];
        if (activity.description) descParts.push(activity.description);
        descParts.push(`Trip: ${calName} — Day ${day.dayNumber} (${day.title})`);
        if (payload.personalNote?.trim()) {
          descParts.push(`Note: ${payload.personalNote.trim()}`);
        }
        if (activity.links && activity.links.length > 0) {
          descParts.push(
            'Links:\n' +
              activity.links.map((l) => `- ${l.label}: ${l.url}`).join('\n')
          );
        }

        const summaryPrefix = activity.icon ? `${activity.icon} ` : '';
        lines.push(
          'BEGIN:VEVENT',
          `UID:${slug}-leg${leg.legNumber}-day${day.dayNumber}-act${idx + 1}@trip-planner.local`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART:${formatIcsLocalDateTime(dateStr, startMins)}`,
          `DTEND:${formatIcsLocalDateTime(dateStr, endMins)}`,
          `SUMMARY:${escapeIcsText(`${summaryPrefix}${activity.title}`)}`,
          `LOCATION:${escapeIcsText(location)}`,
          `DESCRIPTION:${escapeIcsText(descParts.join('\n\n'))}`,
          `CATEGORIES:${escapeIcsText(leg.destination.tags.join(',') || 'Travel')}`,
          'END:VEVENT'
        );
      });
    }
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

// ============================================================================
// Formatted Markdown (.md) Export
// ============================================================================

export function generateMarkdown(payload: CuratedSchedulePayload): string {
  const title = payload.tripName.trim() || 'Curated Trip Schedule';
  const stats = getScheduleStats(payload.legs);
  const lines: string[] = [];

  lines.push(`# ${title}`);
  lines.push('');
  lines.push(
    `**Route:** ${stats.destinationsSummary}  `
  );
  lines.push(
    `**Schedule:** ${stats.dateRangeLabel} · ${stats.destinationCount} ${stats.destinationCount === 1 ? 'destination' : 'destinations'} · ${stats.dayCount} ${stats.dayCount === 1 ? 'day' : 'days'} · ${stats.activityCount} ${stats.activityCount === 1 ? 'activity' : 'activities'}`
  );
  if (payload.scope === 'picked') {
    lines.push('**Selection:** Curated picked activities');
  }
  lines.push('');

  if (payload.personalNote?.trim()) {
    lines.push(`> ${payload.personalNote.trim().replace(/\n/g, '\n> ')}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('');

  for (const leg of payload.legs) {
    const modeLabel =
      leg.travelMode === 'flight'
        ? 'Flight'
        : leg.travelMode === 'drive'
          ? 'Drive'
          : leg.travelMode === 'train'
            ? 'Train'
            : 'Ferry';

    lines.push(
      `## Leg ${leg.legNumber}: ${leg.destination.name}${leg.destination.country ? `, ${leg.destination.country}` : ''}`
    );
    const metaBits = [
      `Days ${leg.startDay}–${leg.endDay}`,
      leg.flightDuration && leg.flightDuration !== '—'
        ? `${modeLabel}: ${leg.flightDuration}`
        : modeLabel,
    ];
    lines.push(`*${metaBits.join(' · ')}*`);
    lines.push('');

    if (leg.parkConditions) {
      lines.push(`> **Notice:** ${leg.parkConditions}`);
      lines.push('');
    }

    for (const day of leg.days) {
      lines.push(
        `### Day ${day.dayNumber} · ${formatReadableDate(day.date)} — ${day.title}`
      );
      if (day.summary) {
        lines.push(`_${day.summary}_`);
      }
      lines.push('');

      for (const act of day.activities) {
        const icon = act.icon ? `${act.icon} ` : '';
        lines.push(`- **${act.time}** — ${icon}**${act.title}**`);
        if (act.description) {
          lines.push(`  ${act.description}`);
        }
        if (act.links && act.links.length > 0) {
          const linkStr = act.links
            .map((l) => `[${l.label}](${l.url})`)
            .join(' · ');
          lines.push(`  Links: ${linkStr}`);
        }
      }
      lines.push('');
    }

    if (leg.localTips && leg.localTips.length > 0) {
      lines.push('**Local Tips:**');
      for (const tip of leg.localTips) {
        lines.push(`- ${tip}`);
      }
      lines.push('');
    }

    if (leg.bookingLinks && leg.bookingLinks.length > 0) {
      lines.push(
        '**Booking & Maps:** ' +
          leg.bookingLinks.map((b) => `[${b.label}](${b.url})`).join(' · ')
      );
      lines.push('');
    }
  }

  return lines.join('\n').trim() + '\n';
}

// ============================================================================
// Plain-Text & HTML Email Generators
// ============================================================================

export function generatePlainTextEmail(payload: CuratedSchedulePayload): {
  subject: string;
  text: string;
} {
  const title = payload.tripName.trim() || 'Curated Trip Schedule';
  const stats = getScheduleStats(payload.legs);
  const subject = `${title} — Curated Schedule (${stats.dateRangeLabel})`;

  const lines: string[] = [];
  lines.push(title.toUpperCase());
  lines.push('='.repeat(Math.min(56, title.length)));
  lines.push(`Route: ${stats.destinationsSummary}`);
  lines.push(
    `Dates: ${stats.dateRangeLabel} (${stats.dayCount} days, ${stats.activityCount} activities)`
  );
  if (payload.scope === 'picked') {
    lines.push('Scope: Curated picked activities');
  }
  lines.push('');

  if (payload.personalNote?.trim()) {
    lines.push('Personal Note:');
    lines.push(payload.personalNote.trim());
    lines.push('');
  }

  for (const leg of payload.legs) {
    lines.push(
      `--- LEG ${leg.legNumber}: ${leg.destination.name}${leg.destination.country ? `, ${leg.destination.country}` : ''} ---`
    );
    for (const day of leg.days) {
      lines.push(
        `\nDay ${day.dayNumber} (${formatReadableDate(day.date)}): ${day.title}`
      );
      for (const act of day.activities) {
        lines.push(`  • ${act.time}  ${act.title}`);
        if (act.description) {
          lines.push(`    ${act.description}`);
        }
      }
    }
    if (leg.localTips && leg.localTips.length > 0) {
      lines.push('\n  Local Tips:');
      for (const tip of leg.localTips) {
        lines.push(`  - ${tip}`);
      }
    }
    lines.push('');
  }

  lines.push('Created with Interactive Trip Planner');

  return { subject, text: lines.join('\n') };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return '#';
}

export function generateHtmlEmail(payload: CuratedSchedulePayload): {
  subject: string;
  html: string;
} {
  const title = payload.tripName.trim() || 'Curated Trip Schedule';
  const stats = getScheduleStats(payload.legs);
  const subject = `${title} — Curated Schedule (${stats.dateRangeLabel})`;

  const legsHtml = payload.legs
    .map((leg) => {
      const daysHtml = leg.days
        .map((day) => {
          const activitiesHtml = day.activities
            .map((act) => {
              const linksHtml =
                act.links && act.links.length > 0
                  ? `<div style="margin-top:6px;">${act.links
                      .slice(0, 3)
                      .map(
                        (l) =>
                          `<a href="${escapeHtml(sanitizeUrl(l.url))}" style="display:inline-block;margin-right:8px;margin-top:4px;font-size:11px;color:#0f766e;text-decoration:underline;">${escapeHtml(l.label)}</a>`
                      )
                      .join('')}</div>`
                  : '';

              return `
                <tr>
                  <td style="padding:10px 12px 10px 0;vertical-align:top;width:64px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:700;color:#0f766e;white-space:nowrap;">
                    ${escapeHtml(act.time)}
                  </td>
                  <td style="padding:10px 0;vertical-align:top;border-bottom:1px solid #e5ece8;">
                    <div style="font-size:14px;font-weight:600;color:#111827;">
                      ${act.icon ? `${escapeHtml(act.icon)} ` : ''}${escapeHtml(act.title)}
                    </div>
                    ${
                      act.description
                        ? `<div style="font-size:13px;color:#4b5563;margin-top:3px;line-height:1.45;">${escapeHtml(act.description)}</div>`
                        : ''
                    }
                    ${linksHtml}
                  </td>
                </tr>`;
            })
            .join('');

          return `
            <div style="margin-top:16px;border:1px solid #dce6e0;border-radius:12px;overflow:hidden;background:#ffffff;">
              <div style="background:#f3f8f5;padding:10px 16px;border-bottom:1px solid #dce6e0;">
                <span style="font-size:12px;font-weight:700;color:#0f766e;text-transform:uppercase;letter-spacing:0.04em;">
                  Day ${day.dayNumber} · ${escapeHtml(formatReadableDate(day.date))}
                </span>
                <div style="font-size:15px;font-weight:600;color:#111827;margin-top:2px;">
                  ${escapeHtml(day.title)}
                </div>
              </div>
              <div style="padding:4px 16px 8px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                  ${activitiesHtml}
                </table>
              </div>
            </div>`;
        })
        .join('');

      const tipsHtml =
        leg.localTips && leg.localTips.length > 0
          ? `<div style="margin-top:12px;padding:12px 14px;background:#f8faf9;border-radius:10px;border-left:3px solid #10b981;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#0f766e;margin-bottom:6px;">Local Tips</div>
              <ul style="margin:0;padding-left:18px;font-size:13px;color:#374151;line-height:1.5;">
                ${leg.localTips.map((t) => `<li style="margin-bottom:3px;">${escapeHtml(t)}</li>`).join('')}
              </ul>
            </div>`
          : '';

      return `
        <div style="margin-top:28px;">
          <div style="display:flex;align-items:center;gap:8px;border-bottom:2px solid #10b981;padding-bottom:8px;">
            <span style="font-size:18px;font-weight:700;color:#0a0f0d;">
              Leg ${leg.legNumber}: ${escapeHtml(leg.destination.name)}${leg.destination.country ? `, ${escapeHtml(leg.destination.country)}` : ''}
            </span>
          </div>
          ${daysHtml}
          ${tipsHtml}
        </div>`;
    })
    .join('');

  const noteHtml = payload.personalNote?.trim()
    ? `<div style="margin:20px 0;padding:14px 16px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;font-size:14px;color:#065f46;line-height:1.5;">
        <strong>Note:</strong> ${escapeHtml(payload.personalNote.trim()).replace(/\n/g, '<br/>')}
      </div>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#eef3f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
  <div style="max-width:660px;margin:0 auto;padding:24px 16px;">
    <div style="background:#0a0f0d;color:#e8e4df;border-radius:16px 16px 0 0;padding:28px 24px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#4fd1a5;">
        ${payload.scope === 'picked' ? 'Curated Picked Schedule' : 'Curated Trip Itinerary'}
      </div>
      <h1 style="margin:8px 0 0 0;font-size:26px;line-height:1.2;color:#ffffff;">
        ${escapeHtml(title)}
      </h1>
      <div style="margin-top:10px;font-size:13px;color:#9ca89f;">
        ${escapeHtml(stats.destinationsSummary)} · ${escapeHtml(stats.dateRangeLabel)} · ${stats.activityCount} ${stats.activityCount === 1 ? 'activity' : 'activities'}
      </div>
    </div>
    <div style="background:#ffffff;border-radius:0 0 16px 16px;padding:20px 24px 28px 24px;border:1px solid #dce6e0;border-top:none;">
      ${noteHtml}
      ${legsHtml}
      <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e5ece8;font-size:12px;color:#6b7280;text-align:center;">
        Generated by Interactive Trip Planner
      </div>
    </div>
  </div>
</body>
</html>`;

  return { subject, html };
}

export const DEFAULT_SENDER_GMAIL = 'donatello0214@gmail.com';

/**
 * Builds a Gmail compose URL targeting the configured sender Gmail account
 * (opens Gmail directly instead of triggering Outlook / default OS mailto handlers).
 */
export function buildGmailComposeUrl(
  recipientEmail: string,
  subject: string,
  plainTextBody: string,
  senderAccount = DEFAULT_SENDER_GMAIL,
  maxUrlLength = 7500
): string {
  const base =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&authuser=${encodeURIComponent(senderAccount.trim())}` +
    `&to=${encodeURIComponent(recipientEmail.trim())}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=`;

  const encodedFull = encodeURIComponent(plainTextBody);
  if (base.length + encodedFull.length <= maxUrlLength) {
    return `${base}${encodedFull}`;
  }

  const notice =
    '\n\n[Schedule shortened to fit Gmail link limits — copy the full itinerary from the app.]';
  const encodedNotice = encodeURIComponent(notice);
  const available = Math.max(0, maxUrlLength - base.length - encodedNotice.length);

  let low = 0;
  let high = plainTextBody.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (encodeURIComponent(plainTextBody.slice(0, mid)).length <= available) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  return `${base}${encodeURIComponent(plainTextBody.slice(0, low))}${encodedNotice}`;
}

/**
 * Builds a safe mailto: URL, truncating the body gracefully if the encoded URL
 * would exceed common OS/client URL length limits (~1850 chars).
 */
export function buildMailtoUrl(
  recipientEmail: string,
  subject: string,
  plainTextBody: string,
  maxUrlLength = 1850
): string {
  const base = `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(subject)}&body=`;
  const encodedFull = encodeURIComponent(plainTextBody);

  if (base.length + encodedFull.length <= maxUrlLength) {
    return `${base}${encodedFull}`;
  }

  const notice =
    '\n\n[Schedule shortened to fit email app link limits — copy the full itinerary from the app.]';
  const encodedNotice = encodeURIComponent(notice);
  const budget = Math.max(120, maxUrlLength - base.length - encodedNotice.length);

  // Binary search the longest prefix of plainTextBody whose URI encoding fits in budget
  let lo = 0;
  let hi = plainTextBody.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (encodeURIComponent(plainTextBody.slice(0, mid)).length <= budget) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  const truncated = plainTextBody.slice(0, lo).trimEnd();
  return `${base}${encodeURIComponent(truncated)}${encodedNotice}`;
}

// ============================================================================
// Printable HTML / PDF View
// ============================================================================

export function generatePrintableHtml(payload: CuratedSchedulePayload): string {
  const title = payload.tripName.trim() || 'Curated Trip Schedule';
  const stats = getScheduleStats(payload.legs);

  const legsMarkup = payload.legs
    .map((leg) => {
      const daysMarkup = leg.days
        .map((day) => {
          const actsMarkup = day.activities
            .map(
              (act) => `
              <div class="activity">
                <div class="time">${escapeHtml(act.time)}</div>
                <div class="act-body">
                  <div class="act-title">${act.icon ? `${escapeHtml(act.icon)} ` : ''}${escapeHtml(act.title)}</div>
                  ${act.description ? `<div class="act-desc">${escapeHtml(act.description)}</div>` : ''}
                </div>
              </div>`
            )
            .join('');

          return `
            <section class="day-card">
              <div class="day-header">
                <span class="day-badge">Day ${day.dayNumber}</span>
                <span class="day-date">${escapeHtml(formatReadableDate(day.date))}</span>
                <span class="day-title">${escapeHtml(day.title)}</span>
              </div>
              <div class="activities">${actsMarkup}</div>
            </section>`;
        })
        .join('');

      const tipsMarkup =
        leg.localTips && leg.localTips.length > 0
          ? `<div class="tips"><strong>Local Tips:</strong><ul>${leg.localTips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul></div>`
          : '';

      return `
        <article class="leg">
          <h2>Leg ${leg.legNumber}: ${escapeHtml(leg.destination.name)}${leg.destination.country ? `, ${escapeHtml(leg.destination.country)}` : ''}</h2>
          ${leg.parkConditions ? `<div class="notice">Notice: ${escapeHtml(leg.parkConditions)}</div>` : ''}
          ${daysMarkup}
          ${tipsMarkup}
        </article>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — Printable Schedule</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #111827;
      background: #ffffff;
      line-height: 1.5;
    }
    .container { max-width: 820px; margin: 0 auto; }
    header {
      border-bottom: 2px solid #0f766e;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0f766e;
    }
    h1 { margin: 4px 0 6px; font-size: 28px; color: #0a0f0d; }
    .meta { font-size: 13px; color: #4b5563; }
    .print-btn {
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid #0f766e;
      background: #0f766e;
      color: #ffffff;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
    }
    .note {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 20px;
      font-size: 13px;
      color: #166534;
    }
    .leg { margin-bottom: 28px; }
    h2 {
      font-size: 18px;
      color: #0a0f0d;
      margin: 0 0 12px;
      padding-bottom: 6px;
      border-bottom: 1px solid #e5e7eb;
    }
    .notice {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12px;
      color: #92400e;
      margin-bottom: 12px;
    }
    .day-card {
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      margin-bottom: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .day-header {
      background: #f8faf9;
      padding: 8px 14px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .day-badge {
      background: #0f766e;
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
    }
    .day-date { font-size: 12px; font-weight: 600; color: #374151; }
    .day-title { font-size: 13px; color: #6b7280; }
    .activities { padding: 8px 14px; }
    .activity {
      display: flex;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f3f4f6;
    }
    .activity:last-child { border-bottom: none; }
    .time {
      width: 56px;
      flex-shrink: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 700;
      color: #0f766e;
      padding-top: 2px;
    }
    .act-title { font-size: 13.5px; font-weight: 600; color: #111827; }
    .act-desc { font-size: 12.5px; color: #4b5563; margin-top: 2px; }
    .tips {
      background: #f9fafb;
      border-left: 3px solid #0f766e;
      padding: 10px 14px;
      font-size: 12.5px;
      color: #374151;
      border-radius: 0 8px 8px 0;
      break-inside: avoid;
    }
    .tips ul { margin: 6px 0 0; padding-left: 18px; }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <div class="eyebrow">${payload.scope === 'picked' ? 'Curated Picked Schedule' : 'Curated Trip Itinerary'}</div>
        <h1>${escapeHtml(title)}</h1>
        <div class="meta">${escapeHtml(stats.destinationsSummary)} · ${escapeHtml(stats.dateRangeLabel)} · ${stats.dayCount} days · ${stats.activityCount} activities</div>
      </div>
      <button class="print-btn no-print" onclick="window.print()">Print / Save PDF</button>
    </header>
    ${payload.personalNote?.trim() ? `<div class="note"><strong>Note:</strong> ${escapeHtml(payload.personalNote.trim()).replace(/\n/g, '<br/>')}</div>` : ''}
    ${legsMarkup}
  </div>
</body>
</html>`;
}

// ============================================================================
// Browser Download & Print Helpers
// ============================================================================

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadICS(payload: CuratedSchedulePayload): void {
  const ics = generateICS(payload);
  const filename = `${slugifyFilename(payload.tripName)}-schedule.ics`;
  downloadTextFile(ics, filename, 'text/calendar;charset=utf-8');
}

export function downloadMarkdown(payload: CuratedSchedulePayload): void {
  const md = generateMarkdown(payload);
  const filename = `${slugifyFilename(payload.tripName)}-itinerary.md`;
  downloadTextFile(md, filename, 'text/markdown;charset=utf-8');
}

/**
 * Opens a styled printable view and triggers the browser print / Save as PDF dialog.
 * Falls back to a hidden iframe if popups are blocked.
 */
export function printSchedule(payload: CuratedSchedulePayload): boolean {
  if (typeof window === 'undefined') return false;
  const html = generatePrintableHtml(payload);

  const popup = window.open('', '_blank', 'width=900,height=720');
  if (popup) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    window.setTimeout(() => {
      try {
        popup.print();
      } catch {
        // User can still click the Print button in the opened tab
      }
    }, 250);
    return true;
  }

  // Fallback when popup blockers prevent window.open
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    return false;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  }, 250);

  return true;
}
