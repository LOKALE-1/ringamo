import { NextResponse } from 'next/server';
import { purchaseDidLogicNumber, setDidLogicDestination } from '@/lib/didlogic';
import {
  createDidLogicBridgeDomain,
  findDidLogicDomainByIdentity,
  didLogicNumberFromDomain,
} from '@/lib/twilio';

// POST /api/numbers/didlogic/claim
// Body: { identity: string, phoneNumber: string }  (phoneNumber e.g. "+27120190767")
// Returns: { phoneNumber, reused? }
//
// Real South African geographic number (021/012/011-style), sourced from
// DIDLogic and bridged into Twilio so it behaves exactly like a native
// Twilio number to the rest of the app — no app-side changes needed.
//
// Flow: purchase the number from DIDLogic → create a dedicated Twilio SIP
// Domain for this owner (Voice URL carries their identity) → point the
// DIDLogic number's destination at that domain. Proven end-to-end with a
// real test call before this route existed.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const identity = body.identity as string | undefined;
    const phoneNumber = body.phoneNumber as string | undefined; // "+27..."

    if (!identity || !phoneNumber) {
      return NextResponse.json(
        { error: 'identity and phoneNumber are required' },
        { status: 400 }
      );
    }

    // One number per user — reuse the existing bridge instead of buying again.
    const existingDomain = await findDidLogicDomainByIdentity(identity);
    if (existingDomain) {
      const existingNumber = didLogicNumberFromDomain(existingDomain.domainName);
      if (existingNumber) {
        return NextResponse.json({ phoneNumber: `+${existingNumber}`, reused: true });
      }
    }

    const didNumber = phoneNumber.replace(/\D/g, ''); // DIDLogic wants digits only
    const origin = process.env.PUBLIC_BASE_URL || new URL(request.url).origin;

    // 1) Buy it from DIDLogic.
    const purchased = await purchaseDidLogicNumber(didNumber);

    // 2) Create this user's dedicated Twilio SIP Domain (auth'd to DIDLogic's
    //    gateways, voice URL carries the owner identity).
    const domain = await createDidLogicBridgeDomain(identity, purchased.number, origin);

    // 3) Tell DIDLogic to forward calls for this number into that domain.
    await setDidLogicDestination(purchased.number, '1', domain.domainName);

    return NextResponse.json({ phoneNumber: `+${purchased.number}` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[/api/numbers/didlogic/claim] Error:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
