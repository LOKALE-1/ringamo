import twilio from 'twilio';

/**
 * REST client authenticated with the Twilio API key/secret — the same
 * credentials that already mint access tokens in /api/token. No Auth Token
 * needed.
 */
export function twilioClient() {
  return twilio(
    process.env.TWILIO_API_KEY_SID!,
    process.env.TWILIO_API_KEY_SECRET!,
    { accountSid: process.env.TWILIO_ACCOUNT_SID! }
  );
}

/**
 * We store each owner's Firebase uid in their number's `friendlyName`, so
 * Twilio itself is the source of truth for the user → number mapping
 * (the web backend only has the Firebase *client* SDK, no Admin/DB).
 *
 * Returns the user's IncomingPhoneNumber, or null if they don't have one.
 */
export async function findNumberByIdentity(identity: string) {
  const client = twilioClient();
  const list = await client.incomingPhoneNumbers.list({
    friendlyName: identity,
    limit: 1,
  });
  return list[0] || null;
}
