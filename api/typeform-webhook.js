const { sql, setup } = require('../lib/database');
const clean = (value, size = 1000) => String(value || '').trim().slice(0, size);
const answerValue = (answer) => answer?.text ?? answer?.email ?? answer?.phone_number ?? answer?.number ?? answer?.boolean ?? answer?.date ?? answer?.url ?? answer?.choice?.label ?? answer?.choices?.labels?.join(', ') ?? answer?.file_url ?? '';
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (process.env.TYPEFORM_WEBHOOK_SECRET && clean(req.query.secret, 300) !== process.env.TYPEFORM_WEBHOOK_SECRET) return res.status(401).json({ error: 'Unauthorized' });
  try {
    await setup();
    const payload = req.body || {}, response = payload.form_response || {}, definitions = new Map((response.definition?.fields || []).map(field => [field.id, field.title]));
    const answers = (response.answers || []).map(answer => ({ field_id: answer.field?.id || '', field_ref: answer.field?.ref || '', question: definitions.get(answer.field?.id) || answer.field?.ref || answer.field?.id || 'Answer', type: answer.type || '', answer: answerValue(answer) }));
    const find = (pattern) => answers.find(item => pattern.test(`${item.question} ${item.field_ref}`))?.answer || '';
    const responseId = clean(response.token || payload.event_id, 200);
    const name = clean(find(/name/i), 200), email = clean(find(/email/i), 320).toLowerCase(), phone = clean(find(/phone/i), 100);
    await sql`INSERT INTO amazon_leads(response_id,form_id,name,email,phone,status,answers,hidden_fields,raw_payload,submitted_at)
      VALUES(${responseId},${clean(response.form_id,200)||null},${name||null},${email||null},${phone||null},'submitted',${JSON.stringify(answers)}::jsonb,${JSON.stringify(response.hidden||{})}::jsonb,${JSON.stringify(payload)}::jsonb,${response.submitted_at ? new Date(response.submitted_at) : new Date()})
      ON CONFLICT(response_id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,phone=EXCLUDED.phone,answers=EXCLUDED.answers,hidden_fields=EXCLUDED.hidden_fields,raw_payload=EXCLUDED.raw_payload,submitted_at=EXCLUDED.submitted_at,updated_at=NOW()`;
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Unable to store submission' });
  }
};
