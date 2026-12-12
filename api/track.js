const { sql, setup } = require('../lib/database');
const clean = (value, size = 500) => String(value || '').trim().slice(0, size);
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (process.env.AMAZON_TRACKING_ENABLED !== 'true') return res.status(204).end();
  try {
    await setup();
    const body = req.body || {};
    await sql`INSERT INTO amazon_events(session_id,event_type,path,source,medium,campaign,content,term,fbclid,response_id,device)
      VALUES(${clean(body.sessionId,100)||null},${clean(body.eventType,50)||'page_view'},${clean(body.path)||null},${clean(body.source,150)||null},${clean(body.medium,150)||null},${clean(body.campaign,150)||null},${clean(body.content,150)||null},${clean(body.term,150)||null},${clean(body.fbclid,500)||null},${clean(body.responseId,200)||null},${clean(body.device,30)||null})`;
    if (body.eventType === 'typeform_submit' && clean(body.responseId, 200)) {
      await sql`INSERT INTO amazon_leads(response_id,status,hidden_fields,submitted_at)
        VALUES(${clean(body.responseId,200)},'awaiting_webhook',${JSON.stringify({ utm_source:body.source||'',utm_medium:body.medium||'',utm_campaign:body.campaign||'',utm_content:body.content||'',utm_term:body.term||'',fbclid:body.fbclid||'' })}::jsonb,NOW())
        ON CONFLICT(response_id) DO NOTHING`;
    }
    return res.status(204).end();
  } catch (error) {
    console.error(error);
    return res.status(204).end();
  }
};
