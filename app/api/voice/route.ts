import { NextResponse } from 'next/server';
import twilio from 'twilio';

// Twilio calls this route when an outbound call is initiated from the client
export async function POST(request: Request) {
  try {
    // Twilio generally sends form-encoded data, so let's handle that
    const formData = await request.formData().catch(() => null);
    
    // We can extract 'To' from standard form data
    const To = formData?.get('To') as string || null;
    const From = process.env.TWILIO_PHONE_NUMBER!;

    console.log(`[/api/voice] Outbound call → To: ${To}, From: ${From}`);

    const twiml = new twilio.twiml.VoiceResponse();

    if (To) {
      const dial = twiml.dial({ callerId: From, answerOnBridge: true });
      // If the "To" is a client identity (not a phone number), use <Client>
      if (To.startsWith('client:')) {
        dial.client(To.replace('client:', ''));
      } else {
        // Otherwise it's a real phone number → dial PSTN
        dial.number(To);
      }
    } else {
      twiml.say('No destination number provided. Goodbye.');
    }

    return new NextResponse(twiml.toString(), {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  } catch (err: any) {
    console.error('[/api/voice] Error:', err.message);
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('An application error occurred.');
    return new NextResponse(twiml.toString(), {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  }
}
