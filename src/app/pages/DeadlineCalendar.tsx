import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { CalendarDays, CalendarPlus, Clock, BadgeCheck } from "lucide-react";
import { SEO } from "../components/SEO";
import { api } from "../services/api";
import { withDeadline } from "../services/deadline";
import { canAddToCalendar, downloadIcs, googleCalendarUrl } from "../services/calendar";

const BRAND = "#500000";

export function DeadlineCalendarPage() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [degree, setDegree] = useState("All");
  const [noIelts, setNoIelts] = useState(false);

  useEffect(() => {
    api.get("/scholarships")
      .then(d => setList(d.map(withDeadline).filter((s: any) => !s.isClosed && s.daysLeft !== undefined)))
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }, []);

  const months = useMemo(() => {
    const shown = list
      .filter(s => degree === "All" || (s.degree || []).some((d: string) => d.toLowerCase().startsWith(degree.toLowerCase().slice(0, 5))))
      .filter(s => !noIelts || !s.ieltsRequired)
      .sort((a, b) => a.daysLeft - b.daysLeft);
    const groups = new Map<string, any[]>();
    for (const s of shown) {
      const [y, m] = s.deadline.split("-").map(Number);
      const key = new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      groups.set(key, [...(groups.get(key) || []), s]);
    }
    return [...groups.entries()];
  }, [list, degree, noIelts]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO
        title="Scholarship Deadline Calendar 2026–2027 | RizQara Global Education"
        description="Every open international scholarship deadline, month by month, with one-click reminders for Google Calendar, Apple Calendar and Outlook."
        keywords="scholarship deadlines 2027, scholarship calendar, fully funded scholarship deadlines"
        canonical="/deadlines"
      />
      <div style={{ background: `linear-gradient(135deg, ${BRAND}, #39000D)` }} className="py-12 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <CalendarDays size={36} className="mx-auto text-white/80 mb-3" />
          <h1 className="text-3xl font-bold text-white mb-2">Scholarship Deadline Calendar</h1>
          <p className="text-red-200 text-sm">Every open deadline, month by month. Add any of them to your calendar in one click.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {["All", "Bachelor", "Master's", "PhD"].map(d => (
            <button key={d} onClick={() => setDegree(d)} aria-pressed={degree === d}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${degree === d ? "bg-[#500000] text-white" : "bg-white text-gray-600 border border-[#500000]/10 hover:text-[#500000]"}`}>
              {d}
            </button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={noIelts} onChange={e => setNoIelts(e.target.checked)} className="w-4 h-4 accent-[#500000]" /> No IELTS only
          </label>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 rounded-2xl bg-white animate-pulse" />)}</div>
        ) : months.length === 0 ? (
          <p className="text-center text-gray-500 py-16">No open deadlines match these filters.</p>
        ) : (
          <div className="space-y-10">
            {months.map(([month, items]) => (
              <section key={month}>
                <h2 className="flex items-center gap-3 text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>
                  {month}
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#500000]/10" style={{ color: BRAND }}>{items.length}</span>
                </h2>
                <ol className="relative border-l-2 border-[#500000]/15 ml-3 space-y-4">
                  {items.map(s => {
                    const day = Number(s.deadline.split("-")[2]);
                    const urgent = s.daysLeft <= 14;
                    return (
                      <li key={s._id} className="relative pl-7">
                        <span className={`absolute -left-[9px] top-5 w-4 h-4 rounded-full ring-4 ring-[#FDF5F7] ${urgent ? "bg-red-500" : "bg-[#500000]"}`} />
                        <div className="bg-white rounded-2xl border border-[#500000]/10 p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-14 h-14 rounded-xl flex-shrink-0 flex flex-col items-center justify-center text-white" style={{ background: urgent ? "linear-gradient(135deg,#DC2626,#991B1B)" : `linear-gradient(135deg, ${BRAND}, #39000D)` }}>
                              <span className="text-xl font-bold leading-none">{day}</span>
                              <span className="text-[10px] uppercase tracking-wider opacity-80">{month.slice(0, 3)}</span>
                            </div>
                            <div className="min-w-0">
                              <Link to={`/scholarships/${s.slug || s._id}`} className="font-bold text-gray-900 hover:text-[#500000] block truncate">{s.name}</Link>
                              <p className="text-xs text-gray-500 truncate">{s.countryFlag} {s.country} · {(s.degree || []).join(", ")} · {s.fundingType}{!s.ieltsRequired ? " · No IELTS" : ""}</p>
                              <p className={`text-xs mt-1 flex items-center gap-1 font-semibold ${urgent ? "text-red-600" : "text-gray-500"}`}>
                                <Clock size={11} /> {s.daysLeft === 0 ? "Closes today" : `${s.daysLeft} days left`}
                                {/expected/i.test(s.rizqaraNote || "") && <span className="ml-1 font-normal text-amber-600">· date expected</span>}
                                {s.lastVerified && <BadgeCheck size={12} className="ml-1 text-emerald-600" aria-label="Verified" />}
                              </p>
                            </div>
                          </div>
                          {canAddToCalendar(s) && (
                            <div className="flex gap-2 sm:flex-col sm:w-36 flex-shrink-0">
                              <a href={googleCalendarUrl(s)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:border-[#500000]/30 hover:text-[#500000]"><CalendarPlus size={13} /> Google</a>
                              <button onClick={() => downloadIcs(s)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:border-[#500000]/30 hover:text-[#500000]"><CalendarPlus size={13} /> Apple / Outlook</button>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-3xl p-6 bg-white border border-[#500000]/10 text-center">
          <p className="font-bold text-gray-900 mb-1">Want automatic reminders?</p>
          <p className="text-sm text-gray-500 mb-4">Save scholarships to your free account and we'll email you 14, 3 and 1 day before each deadline.</p>
          <Link to="/register" className="inline-flex px-6 py-2.5 rounded-full text-white text-sm font-semibold" style={{ backgroundColor: BRAND }}>Create free account</Link>
        </div>
      </div>
    </div>
  );
}
