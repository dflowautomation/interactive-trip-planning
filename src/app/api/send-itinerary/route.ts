import {
  buildGmailComposeUrl,
  CuratedSchedulePayload,
  DEFAULT_SENDER_GMAIL,
  ExportScope,
  generateHtmlEmail,
  generatePlainTextEmail,
} from '@/lib/itineraryExport';
import { TripLeg } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface SendItineraryRequestBody {
  to?: unknown;
  tripName?: unknown;
  startDate?: unknown;
  legs?: unknown;
  scope?: unknown;
  personalNote?: unknown;
}

function isValidLegsArray(legs: unknown): legs is TripLeg[] {
  if (!Array.isArray(legs) || legs.length === 0) return false;
  return legs.every(
    (leg) =>
      leg !== null &&
      typeof leg === 'object' &&
      'destination' in leg &&
      leg.destination !== null &&
      typeof leg.destination === 'object' &&
      typeof (leg.destination as { name?: unknown }).name === 'string' &&
      Array.isArray((leg as { days?: unknown }).days)
  );
}

export async function POST(request: Request) {
  let body: SendItineraryRequestBody;
  try {
    body = (await request.json()) as SendItineraryRequestBody;
  } catch {
    return Response.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const recipientEmail =
    typeof body.to === 'string' ? body.to.trim() : '';

  if (
    !recipientEmail ||
    recipientEmail.length > 254 ||
    !EMAIL_REGEX.test(recipientEmail)
  ) {
    return Response.json(
      { error: 'Please provide a valid recipient email address.' },
      { status: 400 }
    );
  }

  if (!isValidLegsArray(body.legs)) {
    return Response.json(
      { error: 'Schedule payload must include at least one destination leg.' },
      { status: 400 }
    );
  }

  const tripName =
    typeof body.tripName === 'string' && body.tripName.trim().length > 0
      ? body.tripName.trim().slice(0, 140)
      : 'Curated Trip Schedule';

  const startDate =
    typeof body.startDate === 'string' ? body.startDate.trim() : undefined;

  const scope: ExportScope =
    body.scope === 'picked' ? 'picked' : 'full';

  const personalNote =
    typeof body.personalNote === 'string'
      ? body.personalNote.trim().slice(0, 1000)
      : undefined;

  const payload: CuratedSchedulePayload = {
    tripName,
    startDate,
    legs: body.legs,
    scope,
    personalNote,
  };

  const { subject, text } = generatePlainTextEmail(payload);
  const { html } = generateHtmlEmail(payload);
  const senderEmail =
    process.env.GMAIL_SENDER_EMAIL?.trim() || DEFAULT_SENDER_GMAIL;
  const gmailUrl = buildGmailComposeUrl(recipientEmail, subject, text, senderEmail);
  const gmailRichComposeUrl = buildGmailComposeUrl(recipientEmail, subject, '', senderEmail);

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `Trip Planner <${senderEmail}>`;

  if (!resendApiKey) {
    return Response.json(
      {
        delivered: false,
        mode: 'gmail_compose',
        senderEmail,
        message: `Ready to send via Gmail (${senderEmail}) to ${recipientEmail}! Use "Copy Rich Email + Open Gmail" and press Ctrl+V in Gmail to include destination photos, styled cards & emojis.`,
        gmailUrl,
        gmailRichComposeUrl,
        subject,
        plainText: text,
        html,
      },
      { status: 200 }
    );
  }

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        reply_to: senderEmail,
        to: [recipientEmail],
        subject,
        html,
        text,
      }),
    });

    if (resendResponse.ok) {
      const data = (await resendResponse.json()) as { id?: string };
      return Response.json(
        {
          delivered: true,
          mode: 'resend',
          senderEmail,
          id: data.id,
          message: `Your curated schedule has been emailed from ${senderEmail} to ${recipientEmail}.`,
        },
        { status: 200 }
      );
    }

    // Graceful fallback to Gmail compose if Resend rejects
    return Response.json(
      {
        delivered: false,
        mode: 'gmail_compose',
        senderEmail,
        message: `Open Gmail (${senderEmail}) below to send your formatted itinerary directly to ${recipientEmail}.`,
        gmailUrl,
        subject,
        plainText: text,
      },
      { status: 200 }
    );
  } catch {
    return Response.json(
      {
        delivered: false,
        mode: 'gmail_compose',
        senderEmail,
        message: `Open Gmail (${senderEmail}) below to send your formatted itinerary directly to ${recipientEmail}.`,
        gmailUrl,
        subject,
        plainText: text,
      },
      { status: 200 }
    );
  }
}
