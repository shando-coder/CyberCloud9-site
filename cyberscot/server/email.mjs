// Server-only adapter. Do not import this module in browser code.
const FROM = 'CyberScot <no-reply@notifications.cybercloud9.com>';
const ORIGIN = 'https://cybercloud9.com';
const PATH = '/cyberscot/teacher-account.html';
const SUBJECTS = {
  verify: 'Verify your CyberScot teacher email',
  reset: 'Reset your CyberScot password'
};

export async function sendAccountEmail(env, { email, purpose, token, requestId, invitation = false }, fetcher = fetch) {
  if (!env.RESEND_API_KEY) throw new Error('EMAIL_NOT_CONFIGURED');
  if ((invitation && purpose !== 'verify') || !Object.hasOwn(SUBJECTS, purpose) ||
      typeof email !== 'string' || email.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      typeof token !== 'string' || !/^[A-Za-z0-9_-]{43,128}$/.test(token) ||
      typeof requestId !== 'string' || !/^[A-Za-z0-9_-]{16,128}$/.test(requestId)) {
    throw new Error('INVALID_EMAIL_REQUEST');
  }
  const url = new URL(PATH, ORIGIN);
  // Fragment keeps bearer tokens out of web server request URLs/referrer headers.
  url.hash = new URLSearchParams({ purpose, token }).toString();
  const action = purpose === 'verify' ? 'verify your email address' : 'reset your password';
  const text = `Use this link to ${action} for CyberScot:\n\n${url.href}\n\n` +
    `The link expires in ${invitation ? 'seven days' : '30 minutes'} and can be used once.\n\n` +
    'If you did not request this, ignore this email. Do not share this link.\n\nCyberScot';
  let response;
  try {
    response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      // Manual mode is supported at our compatibility date and never follows redirects.
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `cyberscot-${purpose}-${requestId}`
      },
      body: JSON.stringify({ from: FROM, to: [email.trim().toLowerCase()], subject: invitation ? 'You have been invited to CyberScot' : SUBJECTS[purpose], text })
    });
  } catch {
    // Never bubble up request URLs, provider bodies, email addresses or secrets.
    throw new Error('EMAIL_UNAVAILABLE');
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(response.status === 429 ? 'EMAIL_RATE_LIMITED' : 'EMAIL_UNAVAILABLE');
  }
  let result;
  try { result = await response.json(); } catch { throw new Error('EMAIL_UNAVAILABLE'); }
  if (typeof result.id !== 'string' || !result.id) throw new Error('EMAIL_UNAVAILABLE');
  return { accepted: true, id: result.id }; // Accepted by provider, not proof of delivery.
}
