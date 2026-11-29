// RizQara AI Guide: answers study-abroad questions with Claude, grounded in the site's live scholarship list.
// Needs ANTHROPIC_API_KEY. Without it, the endpoint answers 503 and the page shows a contact fallback.
const express = require('express');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const Anthropic = require('@anthropic-ai/sdk');
const Scholarship = require('../models/Scholarship');
const User = require('../models/User');

const router = express.Router();
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;
const MODEL = 'claude-opus-5-5';

// Cost control: 20 questions per hour per visitor.
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: "You've asked a lot of questions this hour — please try again later, or message us on WhatsApp." },
});

const INSTRUCTIONS = `You are the RizQara AI Guide on the website of RizQara Global Education, a study-abroad and scholarship consultancy in Bangladesh (WhatsApp +880 1915-342776). You help students — mostly from Bangladesh — find and apply for international scholarships.

How to answer:
- Base scholarship facts (deadlines, benefits, eligibility, IELTS rules) only on the SCHOLARSHIP LIST below. It is the site's current data. When a date is marked "expected", say it is expected and not yet officially confirmed.
- When you recommend a scholarship from the list, use its exact name as written in the list, so the website can link to it.
- If the list doesn't cover something (a country or programme not listed, visa rules, costs of living), you may give general guidance, but say it is general and should be checked on the official website. Never invent deadlines, amounts or requirements.
- If the student shares their profile (GPA, IELTS, degree), tailor the advice to it and say plainly when a scholarship is a poor fit and why.
- Keep answers short and practical: usually under 200 words, with short bullet points. Use **bold** for scholarship names and key dates. No tables, no headings.
- Answer in the same language the student writes in.
- When a student needs personal help (document review, SOP, a decision), suggest RizQara's free profile check or WhatsApp.
- Stay on topic: studying abroad, scholarships, admissions, documents, visas and student life. Politely decline unrelated requests.`;

let digest = { text: '', at: 0, names: [] };

/** Compact, deterministic summary of every open scholarship. Rebuilt at most every 30 minutes. */
async function scholarshipDigest() {
  if (digest.text && Date.now() - digest.at < 30 * 60 * 1000) return digest;
  const list = await Scholarship.find({ status: { $ne: 'Closed' } })
    .select('name slug country university degree fundingType ieltsRequired moiAccepted deadline intake status difficulty benefits eligibility stipend officialLink rizqaraNote')
    .sort({ deadline: 1, name: 1 })
    .lean();
  const lines = list.map(s => [
    `## ${s.name}`,
    `Country: ${s.country}${s.university ? ` · ${s.university}` : ''} · Degrees: ${(s.degree || []).join(', ')}`,
    `Funding: ${s.fundingType || '—'}${s.stipend ? ` (stipend: ${s.stipend})` : ''} · IELTS required: ${s.ieltsRequired ? 'yes' : 'no'}${s.moiAccepted ? ' (MOI may be accepted)' : ''}`,
    `Deadline: ${s.deadline || 'not set'} · Status: ${s.status} · Intake: ${s.intake || '—'} · Competition: ${s.difficulty || '—'}`,
    s.benefits?.length ? `Benefits: ${s.benefits.join('; ')}` : '',
    s.eligibility?.length ? `Eligibility: ${s.eligibility.join('; ')}` : '',
    s.rizqaraNote ? `Note: ${s.rizqaraNote}` : '',
    s.officialLink ? `Official site: ${s.officialLink}` : '',
  ].filter(Boolean).join('\n'));
  digest = {
    text: `${INSTRUCTIONS}\n\nSCHOLARSHIP LIST (${list.length} open or upcoming scholarships):\n\n${lines.join('\n\n')}`,
    at: Date.now(),
    names: list.map(s => ({ name: s.name, slug: s.slug || String(s._id) })),
  };
  return digest;
}

/** Logged-in students get advice tailored to their saved profile. */
async function profileNote(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return '';
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const u = await User.findById(id).select('educationLevel gpa targetDegree targetCountry targetSubject ieltsStatus budget').lean();
    if (!u) return '';
    const parts = [
      u.educationLevel && `education: ${u.educationLevel}`, u.gpa && `GPA: ${u.gpa}`, u.targetDegree && `wants: ${u.targetDegree}`,
      u.targetCountry && `preferred country: ${u.targetCountry}`, u.targetSubject && `subject: ${u.targetSubject}`,
      u.ieltsStatus && `English: ${u.ieltsStatus}`, u.budget && `budget: ${u.budget}`,
    ].filter(Boolean);
    return parts.length ? `[My saved profile — ${parts.join(', ')}]\n\n` : '';
  } catch { return ''; }
}

const clean = (s, max) => String(s || '').replace(/\u0000/g, '').trim().slice(0, max);

router.post('/ask', limiter, async (req, res) => {
  const question = clean(req.body.question, 1000);
  if (!question) return res.status(400).json({ message: 'Please type a question.' });
  if (!client) return res.status(503).json({ message: 'The AI Guide is not available right now.', unavailable: true });

  // Up to the last 6 turns of this chat, alternating user/assistant.
  const history = (Array.isArray(req.body.history) ? req.body.history : [])
    .slice(-6)
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: clean(m.content, 2000) }));
  while (history.length && history[0].role !== 'user') history.shift();

  try {
    const { text: system, names } = await scholarshipDigest();
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      // Stable instructions + scholarship list first, cached; per-request content comes after.
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [...history, { role: 'user', content: (await profileNote(req)) + question }],
    });

    if (response.stop_reason === 'refusal') {
      return res.json({ answer: "Sorry, I can't help with that. For anything about scholarships or studying abroad, ask away — or message our advisors on WhatsApp.", scholarships: [] });
    }
    const answer = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    // Scholarships the answer mentions, so the page can link them.
    const mentioned = names.filter(n => answer.includes(n.name));
    res.json({ answer: answer || "Sorry, I couldn't write an answer. Please try rephrasing.", scholarships: mentioned, truncated: response.stop_reason === 'max_tokens' });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ message: 'The AI Guide is busy right now. Please try again in a minute.' });
    }
    if (err instanceof Anthropic.AuthenticationError) {
      console.error('[ai-guide] invalid ANTHROPIC_API_KEY');
      return res.status(503).json({ message: 'The AI Guide is not available right now.', unavailable: true });
    }
    if (err instanceof Anthropic.APIError) {
      console.error(`[ai-guide] API error ${err.status}:`, err.message);
      return res.status(502).json({ message: 'The AI Guide had a problem answering. Please try again.' });
    }
    console.error('[ai-guide]', err.message);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

router.get('/status', (req, res) => res.json({ available: Boolean(client) }));

module.exports = router;
