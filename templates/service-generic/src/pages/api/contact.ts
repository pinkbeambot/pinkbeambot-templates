export const prerender = false;

import type { APIRoute } from 'astro';
import { Resend } from 'resend';

export const POST: APIRoute = async ({ request }) => {
  const data = await request.formData();
  const name = data.get('name') as string;
  const email = data.get('email') as string;
  const message = data.get('message') as string;

  if (!name || !email || !message) {
    return new Response(
      JSON.stringify({ message: "Data fragmentation detected. All fields required." }),
      { status: 400 }
    );
  }

  // Initialize Resend with the environment variable
  const resend = new Resend(import.meta.env.RESEND_API_KEY);

  try {
    const { data: emailData, error } = await resend.emails.send({
      from: 'Mother Goose Ops <onboarding@resend.dev>', // Default testing domain
      to: ['pinkbeambot+servicetemplate@gmail.com'], // Deliver to your secure inbox
      subject: `[SECURE CHANNEL] New Transmission from ${name}`,
      html: `
        <div style="font-family: monospace; color: #333; padding: 20px; background: #f4f4f4; border-left: 4px solid #d946ef;">
          <h2 style="color: #d946ef;">Encrypted Signal Received</h2>
          <p><strong>Operative:</strong> ${name}</p>
          <p><strong>Frequency:</strong> ${email}</p>
          <hr style="border: 1px dashed #ccc; margin: 20px 0;">
          <h3 style="margin-bottom: 10px;">Transmission Content:</h3>
          <div style="background: #fff; padding: 15px; border-radius: 4px; border: 1px solid #ddd;">
            ${message.replace(/\n/g, '<br>')}
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #666;">
            timestamp: ${new Date().toISOString()} | origin: mother-goose-terminal
          </p>
        </div>
      `,
      replyTo: email,
    });

    if (error) {
      console.error('Resend Error:', error);
      return new Response(
        JSON.stringify({ message: "Signal Jammed: " + error.message }),
        { status: 500 }
      );
    }

    return new Response(
      JSON.stringify({
        message: "Transmission received. The satellite acknowledges your signal."
      }),
      { status: 200 }
    );

  } catch (e: any) {
    console.error('Server Error:', e);
    return new Response(
      JSON.stringify({ message: "Critical System Failure: " + e.message }),
      { status: 500 }
    );
  }
};
