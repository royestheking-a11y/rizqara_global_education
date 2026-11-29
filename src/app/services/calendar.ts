// "Add to calendar" for scholarship deadlines: Google Calendar link + downloadable .ics (Apple/Outlook).
type Deadline = { name: string; deadline?: string; slug?: string; _id?: string; officialLink?: string };

const SITE = typeof window !== "undefined" ? window.location.origin : "";

function dayRange(deadline?: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline || "");
  if (!m) return null;
  const start = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
  return { start: fmt(start), end: fmt(end) };
}

const pageUrl = (s: Deadline) => `${SITE}/scholarships/${s.slug || s._id}`;
const details = (s: Deadline) =>
  `Application deadline for ${s.name}.\n\nDetails: ${pageUrl(s)}${s.officialLink ? `\nOfficial site: ${s.officialLink}` : ""}\n\nConfirm the exact time on the official website.`;

export function canAddToCalendar(s: Deadline) {
  return Boolean(dayRange(s.deadline));
}

export function googleCalendarUrl(s: Deadline) {
  const r = dayRange(s.deadline);
  if (!r) return "";
  const q = new URLSearchParams({ action: "TEMPLATE", text: `Deadline: ${s.name}`, dates: `${r.start}/${r.end}`, details: details(s) });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function downloadIcs(s: Deadline) {
  const r = dayRange(s.deadline);
  if (!r) return;
  const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//RizQara Global Education//Scholarship deadlines//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${(s.slug || s._id || s.name).replace(/[^\w-]/g, "")}-deadline@rizqara`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${r.start}`, `DTEND;VALUE=DATE:${r.end}`,
    `SUMMARY:${esc(`Deadline: ${s.name}`)}`,
    `DESCRIPTION:${esc(details(s))}`,
    `URL:${pageUrl(s)}`,
    // Reminders 7 days and 1 day before.
    "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${esc(`${s.name} closes in 7 days`)}`, "END:VALARM",
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(`${s.name} closes tomorrow`)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(s.slug || "scholarship")}-deadline.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** "28 Nov 2026" from "2026-11-28". */
export function formatDay(day?: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
}
