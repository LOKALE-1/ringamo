import { NextResponse } from 'next/server';
import { findNumberByIdentity } from '@/lib/twilio';

// POST /api/numbers/mine
// Body: { identity: string }
// Returns: { phoneNumber: string | null }
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const identity = body.identity as string | undefined;

    if (!identity) {
      return NextResponse.json(
        { error: 'identity is required' },
        { status: 400 }
      );
    }

    const existing = await findNumberByIdentity(identity);
    return NextResponse.json({
      phoneNumber: existing ? existing.phoneNumber : null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[/api/numbers/mine] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
