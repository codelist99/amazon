const { sql, setup } = require('../lib/database');
const { safe, token, authorized } = require('../lib/admin');
module.exports = async (req, res) => {
  try {
    await setup();
    const action = String(req.query.action || 'report');
    if (action === 'login' && req.method === 'POST') {
      if (!safe(req.body?.pin, process.env.AMAZON_ADMIN_PIN || '187')) return res.status(401).json({ error: 'Incorrect PIN' });
      res.setHeader('Set-Cookie', `amazon_admin=${encodeURIComponent(token())}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
      return res.status(200).json({ ok: true });
    }
    if (!authorized(req)) return res.status(401).json({ error: 'Admin sign-in required' });
    if (action !== 'report') return res.status(404).json({ error: 'Not found' });
    const [leads, events, totals] = await Promise.all([
      sql`SELECT id,response_id,name,email,phone,status,answers,hidden_fields,submitted_at,created_at FROM amazon_leads ORDER BY COALESCE(submitted_at,created_at) DESC LIMIT 500`,
      sql`SELECT event_type,COUNT(*)::int count,COUNT(DISTINCT session_id)::int people FROM amazon_events GROUP BY event_type ORDER BY count DESC`,
      sql`SELECT COUNT(DISTINCT session_id)::int visitors,COUNT(*) FILTER(WHERE event_type='page_view')::int views,COUNT(DISTINCT session_id) FILTER(WHERE event_type='typeform_loaded')::int form_visitors,COUNT(DISTINCT session_id) FILTER(WHERE event_type='typeform_submit')::int browser_submits FROM amazon_events`
    ]);
    return res.status(200).json({ updatedAt:new Date(), summary:{ ...totals[0], leads:leads.length }, events, leads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Reporting service unavailable' });
  }
};
