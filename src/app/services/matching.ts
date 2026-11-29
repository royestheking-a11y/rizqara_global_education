// Profile-based scholarship matching. Pure function: same profile + scholarship always gives the same score.
// Profile values come from the registration/profile form (see Register.tsx).

export type Profile = {
  educationLevel?: string; gpa?: string; targetDegree?: string; targetCountry?: string;
  targetSubject?: string; ieltsStatus?: string; budget?: string;
};
export type MatchScholarship = {
  degree?: string[]; country?: string; fundingType?: string; ieltsRequired?: boolean; moiAccepted?: boolean;
  difficulty?: string; subjects?: string[];
};
export type MatchReason = { ok: boolean | null; text: string };
export type MatchResult = { score: number; reasons: MatchReason[]; eligible: boolean };

const norm = (s?: string) => (s || "").toLowerCase();

/** The degree a student is heading for: their stated target, or the next step after their current level. */
function wantedDegree(p: Profile): string | null {
  if (p.targetDegree) return p.targetDegree === "MBBS" || p.targetDegree === "Foundation" ? "Bachelor" : p.targetDegree;
  const e = norm(p.educationLevel);
  if (e.includes("hsc") || e.includes("a level")) return "Bachelor";
  if (e.includes("bachelor")) return "Master's";
  if (e.includes("master")) return "PhD";
  return null;
}

/** Grades as a 0–1 fraction. Accepts "75%", "4.83" (out of 5 for HSC/O-A level), "3.5" (out of 4). */
function gradeFraction(p: Profile): number | null {
  const raw = (p.gpa || "").replace(",", ".");
  const n = parseFloat(raw);
  if (!isFinite(n) || n <= 0) return null;
  if (raw.includes("%") || n > 5) return Math.min(n / 100, 1);
  const school = /hsc|o level|a level/.test(norm(p.educationLevel));
  return Math.min(n / (school || n > 4 ? 5 : 4), 1);
}

const DIFFICULTY_BAR: Record<string, number> = { Easy: 0.6, Medium: 0.7, Competitive: 0.8, "Highly Competitive": 0.88 };

/** True when the profile has enough information for a meaningful score. */
export function canMatch(p?: Profile | null): boolean {
  if (!p) return false;
  return [p.educationLevel || p.targetDegree, p.gpa, p.ieltsStatus].filter(Boolean).length >= 2;
}

export function matchScholarship(p: Profile, s: MatchScholarship): MatchResult {
  const reasons: MatchReason[] = [];
  let score = 0;
  let eligible = true;

  // Degree level (30)
  const want = wantedDegree(p);
  const offered = s.degree || [];
  if (!want) { score += 15; reasons.push({ ok: null, text: "Add your education level to check the degree fit" }); }
  else if (offered.some(d => norm(d).startsWith(norm(want).slice(0, 5)))) { score += 30; reasons.push({ ok: true, text: `Offers ${want} study` }); }
  else { eligible = false; reasons.push({ ok: false, text: `Doesn't offer ${want} study (${offered.join(", ") || "other levels"})` }); }

  // Grades vs competitiveness (20)
  const g = gradeFraction(p);
  const bar = DIFFICULTY_BAR[s.difficulty || "Medium"] ?? 0.7;
  if (g === null) { score += 10; reasons.push({ ok: null, text: "Add your GPA to compare with the competition" }); }
  else if (g >= bar) { score += 20; reasons.push({ ok: true, text: `Your grades are strong for a ${norm(s.difficulty || "medium")} scholarship` }); }
  else {
    score += Math.round(20 * Math.max(0, 1 - (bar - g) * 4));
    reasons.push({ ok: g >= bar - 0.1 ? null : false, text: `${s.difficulty || "This"} scholarship — higher grades improve your chances` });
  }

  // English (20)
  const ielts = norm(p.ieltsStatus);
  if (!s.ieltsRequired) { score += 20; reasons.push({ ok: true, text: "No IELTS required" }); }
  else if (!ielts) { score += 10; reasons.push({ ok: null, text: "IELTS required — add your IELTS status" }); }
  else if (ielts.includes("7.0")) { score += 20; reasons.push({ ok: true, text: "Your IELTS 7.0+ meets the requirement" }); }
  else if (ielts.includes("6.0")) { score += 17; reasons.push({ ok: true, text: "Your IELTS 6.0–6.5 meets most requirements" }); }
  else if (ielts.includes("5.0")) { score += 8; reasons.push({ ok: false, text: "Most programmes need IELTS 6.0+" }); }
  else if (s.moiAccepted) { score += 12; reasons.push({ ok: null, text: "IELTS usually required, but an MOI letter may be accepted" }); }
  else { score += ielts.includes("planning") ? 7 : 2; reasons.push({ ok: false, text: "IELTS (or equivalent) is required" }); }

  // Funding vs budget (15)
  const budget = norm(p.budget);
  const full = s.fundingType === "Fully Funded";
  if (!budget) { score += full ? 12 : 8; reasons.push({ ok: full ? true : null, text: full ? "Fully funded" : `${s.fundingType || "Partial"} scholarship` }); }
  else if (budget.includes("fully funded")) {
    score += full ? 15 : 4;
    reasons.push({ ok: full, text: full ? "Fully funded — matches your budget" : "Not fully funded — you'd need to cover some costs" });
  } else { score += full ? 15 : 11; reasons.push({ ok: true, text: full ? "Fully funded" : "Partial funding fits your budget" }); }

  // Country (15)
  const tc = norm(p.targetCountry);
  if (!tc || tc.includes("multiple")) score += 10;
  else if (norm(s.country) === tc || (tc === "turkey" && norm(s.country).includes("türk"))) { score += 15; reasons.push({ ok: true, text: `In your preferred country, ${s.country}` }); }
  else { score += 4; reasons.push({ ok: null, text: `In ${s.country}, not your preferred ${p.targetCountry}` }); }

  if (!eligible) score = Math.min(score, 25);
  return { score: Math.max(0, Math.min(100, Math.round(score))), reasons, eligible };
}

/** Adds `matchScore` (or removes stored placeholder scores) for a list of scholarships. */
export function withMatch<T extends MatchScholarship & { matchScore?: number }>(list: T[], profile?: Profile | null): (T & { match?: MatchResult })[] {
  const usable = canMatch(profile);
  return list.map(s => {
    if (!usable) return { ...s, matchScore: undefined, match: undefined };
    const match = matchScholarship(profile!, s);
    return { ...s, matchScore: match.score, match };
  });
}
