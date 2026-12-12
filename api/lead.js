const { sql, setup } = require('../lib/database');
const clean = (value, size = 1000) => String(value || '').trim().slice(0, size);
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    await setup();
    const body = req.body || {}, responseId = clean(body.responseId, 200) || `local_${Date.now()}_${Math.random().toString(36).slice(2,10)}`;
    const answers = Array.isArray(body.answers) ? body.answers.slice(0, 30).map(item => ({ question:clean(item.question,500), answer:clean(item.answer,1000), field_ref:clean(item.field_ref,100) })) : [];
    const hidden = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
    await sql`INSERT INTO amazon_leads(response_id,form_id,name,email,phone,status,answers,hidden_fields,raw_payload,submitted_at)
      VALUES(${responseId},'local-six-question',${clean(body.name,200)||null},${clean(body.email,320).toLowerCase()||null},${clean(body.phone,100)||null},'submitted',${JSON.stringify(answers)}::jsonb,${JSON.stringify(hidden)}::jsonb,${JSON.stringify(body)}::jsonb,NOW())
      ON CONFLICT(response_id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,phone=EXCLUDED.phone,status='submitted',answers=EXCLUDED.answers,hidden_fields=EXCLUDED.hidden_fields,raw_payload=EXCLUDED.raw_payload,submitted_at=NOW(),updated_at=NOW()`;
    return res.status(201).json({ ok:true, responseId });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error:'Unable to save your information. Please try again.' });
  }
};
