// Deadline reminders for students' saved scholarships.
// Every few hours: for each saved, still-open scholarship whose deadline is 14, 3 or 1 day(s) away,
// send one email (if the student allows it) and add a dashboard notification. Each reminder is sent once.
const User = require('../models/User');
const Scholarship = require('../models/Scholarship');
const { sendMail, button } = require('../utils/mailer');

const STEPS = [1, 3, 14];               // days before the deadline
const EVERY = 6 * 60 * 60 * 1000;       // check every 6 hours
const SITE = (process.env.FRONTEND_URL || 'https://rizqaraglobaleducation.vercel.app').replace(/\/$/, '');
const DAY = 24 * 60 * 60 * 1000;

function daysLeft(deadline, now) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline || '');
  if (!m) return null;
  const end = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((end - today) / DAY);
}

const esc = s => String(s || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

async function runReminders(now = new Date(), { onlyUserId } = {}) {
  const filter = { role: 'student', 'savedScholarships.0': { $exists: true }, ...(onlyUserId ? { _id: onlyUserId } : {}) };
  const users = await User.find(filter)
    .select('+remindersSent name email savedScholarships notifications emailReminders');
  let emails = 0, notes = 0;

  for (const user of users) {
    const saved = await Scholarship.find({ _id: { $in: user.savedScholarships }, status: { $ne: 'Closed' } }, { name: 1, slug: 1, deadline: 1 }).lean();
    const sent = new Set(user.remindersSent || []);
    const due = [];

    for (const s of saved) {
      const left = daysLeft(s.deadline, now);
      if (left === null || left < 0) continue;
      const step = STEPS.find(n => left <= n);          // smallest step that applies
      if (!step || sent.has(`${s._id}:${step}`)) continue;
      due.push({ s, left });
      // Mark this step and every larger one, so a late save doesn't trigger the 14-day email afterwards.
      STEPS.filter(n => n >= step).forEach(n => sent.add(`${s._id}:${n}`));
    }
    if (!due.length) continue;

    const when = l => (l === 0 ? 'today' : l === 1 ? 'tomorrow' : `in ${l} days`);
    for (const { s, left } of due) {
      user.notifications.unshift({
        id: `reminder-${s._id}-${left}-${now.getTime()}`,
        title: 'Deadline reminder',
        message: `⏰ ${s.name} closes ${when(left)} (${fmt(s.deadline)}). Make sure your application is submitted.`,
        date: now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        type: 'deadline',
        isRead: false,
      });
      notes++;
    }
    user.notifications = user.notifications.slice(0, 100);
    user.remindersSent = [...sent];
    await user.save();

    if (user.emailReminders !== false && user.email) {
      const rows = due
        .sort((a, b) => a.left - b.left)
        .map(({ s, left }) => `<tr><td style="padding:10px 0;border-bottom:1px solid #f1e4e7"><a href="${SITE}/scholarships/${esc(s.slug || s._id)}" style="color:#500000;font-weight:bold;text-decoration:none">${esc(s.name)}</a><br><span style="color:#6b7280;font-size:13px">Closes ${when(left)} · ${fmt(s.deadline)}</span></td></tr>`)
        .join('');
      const first = due.sort((a, b) => a.left - b.left)[0];
      try {
        await sendMail({
          to: user.email,
          subject: due.length === 1 ? `⏰ ${first.s.name} closes ${when(first.left)}` : `⏰ ${due.length} saved scholarships are closing soon`,
          title: 'Deadline reminder',
          text: `Hi ${user.name}, these saved scholarships are closing soon: ${due.map(d => `${d.s.name} (${fmt(d.s.deadline)})`).join('; ')}. ${SITE}/dashboard`,
          html: `<p style="margin:0 0 12px;line-height:1.6">Hi ${esc(user.name)}, ${due.length === 1 ? 'a scholarship you saved is' : 'some scholarships you saved are'} closing soon:</p>
                 <table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">${rows}</table>
                 <p style="margin:0 0 20px">${button(`${SITE}/dashboard`, 'Open my dashboard')}</p>
                 <p style="margin:0;color:#9ca3af;font-size:12px">Need help finishing your application? Reply to this email or message us on WhatsApp. You can turn off these emails in Dashboard → Notifications.</p>`,
        });
        emails++;
      } catch (err) {
        console.error('[reminders] email failed for', user.email, err.message);
      }
    }
  }
  if (emails || notes) console.log(`[reminders] ${notes} notifications, ${emails} emails`);
  return { users: users.length, emails, notes };
}

function startReminderJob() {
  // Off unless explicitly enabled, so local/dev servers pointed at the live database never message real students.
  if (process.env.ENABLE_REMINDERS !== 'true') { console.log('[reminders] disabled (set ENABLE_REMINDERS=true to enable)'); return; }
  console.log('[reminders] enabled: checking every 6 hours');
  setTimeout(() => runReminders().catch(e => console.error('[reminders]', e.message)), 60 * 1000);
  setInterval(() => runReminders().catch(e => console.error('[reminders]', e.message)), EVERY);
}

module.exports = { startReminderJob, runReminders, daysLeft };
