// Turns a scholarship's stored `deadline` ("YYYY-MM-DD") into display fields.
// daysLeft is only set while the scholarship is still open, so "N days left" never shows on closed ones.

const DAY = 24 * 60 * 60 * 1000;

export function withDeadline<T extends { deadline?: string; status?: string }>(s: T): T & { daysLeft?: number; deadlineLabel: string; isClosed: boolean } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.deadline || "");
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = date ? Math.round((date.getTime() - today.getTime()) / DAY) : undefined;
  const isClosed = s.status === "Closed" || (days !== undefined && days < 0);

  const deadlineLabel = isClosed
    ? "Closed"
    : date
      ? date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
      : "To be announced";

  return { ...s, daysLeft: !isClosed && days !== undefined ? Math.max(days, 0) : undefined, deadlineLabel, isClosed };
}

/** Open scholarships first (soonest deadline first), then ones without a date, closed ones last. */
export function byDeadline(a: { daysLeft?: number; isClosed?: boolean }, b: { daysLeft?: number; isClosed?: boolean }) {
  const rank = (s: { daysLeft?: number; isClosed?: boolean }) => (s.isClosed ? 2 : s.daysLeft === undefined ? 1 : 0);
  return rank(a) - rank(b) || (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999);
}
