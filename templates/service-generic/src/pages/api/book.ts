export const prerender = false;

import type { APIRoute } from 'astro';
import { google } from 'googleapis';

export const POST: APIRoute = async ({ request }) => {
  const data = await request.formData();
  const name = data.get('name') as string;
  const email = data.get('email') as string;
  const date = data.get('date') as string; // Expecting YYYY-MM-DD
  const time = data.get('time') as string; // Expecting HH:mm
  const service = data.get('service') as string;

  if (!name || !email || !date || !time || !service) {
    return new Response(
      JSON.stringify({ message: "Temporal coordinates missing. All fields required." }),
      { status: 400 }
    );
  }

  // Auth with Google
  const auth = new google.auth.JWT(
    import.meta.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    undefined,
    import.meta.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    ['https://www.googleapis.com/auth/calendar']
  );

  const calendar = google.calendar({ version: 'v3', auth });

  // Calculate start/end time (Default 1 hour duration)
  const startDateTime = `${date}T${time}:00`;
  const startDate = new Date(startDateTime);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // +1 Hour

  try {
    // 1. Check for conflicts (simple check)
    const events = await calendar.events.list({
      calendarId: 'primary',
      timeMin: startDate.toISOString(),
      timeMax: endDate.toISOString(),
      singleEvents: true,
    });

    if (events.data.items && events.data.items.length > 0) {
       return new Response(
        JSON.stringify({ message: "Timeline conflict detected. The Pink Beam is occupied at these coordinates." }),
        { status: 409 }
      );
    }

    // 2. Create Event
    await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: `[VALIS] ${service} for ${name}`,
        description: `Operative: ${name}\nContact: ${email}\nService: ${service}`,
        start: { dateTime: startDate.toISOString() },
        end: { dateTime: endDate.toISOString() },
        attendees: [{ email: email }], // Invites the user
      },
    });

    return new Response(
      JSON.stringify({
        message: "Event inscribed in the Hologram. Calendar updated."
      }),
      { status: 200 }
    );

  } catch (e: any) {
    console.error('Calendar Error:', e);
    return new Response(
      JSON.stringify({ message: "Google Matrix Failure: " + e.message }),
      { status: 500 }
    );
  }
};
