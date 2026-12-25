import { ensureLearningTables, getSql } from '../server/db.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.companyWebsite || body.honeypot) {
      return Response.json({ ok: true, message: 'You are on the cohort waitlist!' }, { status: 201 });
    }
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const whatsapp = String(body.whatsapp || '').trim().slice(0, 32);
    const trainingId = String(body.trainingId || 'general').trim().slice(0, 80);
    const trainingTitle = String(body.trainingTitle || 'Live Cohort').trim().slice(0, 160);
    const experience = String(body.experience || '').trim().slice(0, 80);
    const notes = String(body.notes || '').trim().slice(0, 1000);

    if (name.length < 2 || name.length > 120) {
      return Response.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    await ensureLearningTables();
    const sql = getSql();

    await sql`
      INSERT INTO cohort_leads (
        name, email, whatsapp, training_id, training_title, experience, notes
      )
      VALUES (
        ${name},
        ${email},
        ${whatsapp || null},
        ${trainingId},
        ${trainingTitle},
        ${experience || null},
        ${notes || null}
      )
    `;

    return Response.json({ ok: true, message: 'You are on the cohort waitlist!' }, { status: 201 });
  } catch (error) {
    console.error('[api/leads] POST error:', error);
    return Response.json({ error: 'Could not submit application right now.' }, { status: 500 });
  }
}
