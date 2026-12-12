const crypto = require('crypto');
const secret = () => process.env.AMAZON_SESSION_SECRET || '';
const safe = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
function token() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}
function authorized(req) {
  try {
    const raw = String(req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('amazon_admin='))?.slice(13);
    const [payload, signature] = decodeURIComponent(raw || '').split('.');
    const expected = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
    return safe(signature, expected) && JSON.parse(Buffer.from(payload, 'base64url')).exp > Date.now();
  } catch { return false; }
}
module.exports = { safe, token, authorized };
