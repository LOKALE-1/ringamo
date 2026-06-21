import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { findNumberByIdentity } from '@/lib/twilio';

// Twilio calls this route when an outbound call is initiated from the client
export async function POST(request: Request) {
  try {
    // Twilio generally sends form-encoded data, so let's handle that
    const formData = await request.formData().catch(() => null);

    // We can extract 'To' from standard form data
    const To = formData?.get('To') as string || null;
    const From = (formData?.get('From') as string) || '';

    // Caller ID = the calling user's OWN provisioned number, so the person they
    // call sees their RingaMo number (not the shared one). Falls back to the
    // shared TWILIO_PHONE_NUMBER if we can't resolve the user's number.
    let callerId = process.env.TWILIO_PHONE_NUMBER!;
    const identity = From.startsWith('client:') ? From.replace('client:', '') : '';
    if (identity) {
      const owned = await findNumberByIdentity(identity);
      if (owned?.phoneNumber) callerId = owned.phoneNumber;
    }

    console.log(`[/api/voice] Outbound call → To: ${To}, callerId: ${callerId}`);

    const twiml = new twilio.twiml.VoiceResponse();

    if (To) {
      const dial = twiml.dial({ callerId, answerOnBridge: true });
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
