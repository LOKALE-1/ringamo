import { NextResponse } from 'next/server';
import { twilioClient } from '@/lib/twilio';

// POST /api/numbers/available
// Body: { country?: "US"|"ZA"|..., areaCode?: string, contains?: string }
// Returns: { numbers: [{ phoneNumber, friendlyName, locality, region }] }
//
// Searching available numbers needs NO regulatory approval — it works today
// for ZA too. Only purchasing a regulated number is gated.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const country = (body.country || 'US').toString().toUpperCase();
    const contains = body.contains ? String(body.contains) : undefined;

    // areaCode filtering only applies to US/CA numbering.
    const areaCode =
      (country === 'US' || country === 'CA') && body.areaCode
        ? Number(body.areaCode)
        : undefined;

    const client = twilioClient();
    // Mobile number type — matches the approved regulatory bundle's
    // "Mobile Business" scope. Local numbers require a separate bundle.
    const numbers = await client
      .availablePhoneNumbers(country)
      .mobile.list({
        areaCode,
        contains,
        voiceEnabled: true,
        limit: 20,
      });

    const result = numbers.map((n) => ({
      phoneNumber: n.phoneNumber,
      friendlyName: n.friendlyName,
      locality: n.locality,
      region: n.region,
    }));

    return NextResponse.json({ numbers: result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[/api/numbers/available] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
