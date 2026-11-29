import { useEffect, useState } from "react";
import { Languages, Linkedin, MapPin, Clock, Navigation } from "lucide-react";
import { api } from "../services/api";
import { OptimizedImage } from "./OptimizedImage";
import { mapEmbedUrl, mapLinkUrl, useSiteSettings } from "../hooks/useSiteSettings";

const BRAND = "#500000";

type Member = { _id: string; name: string; role?: string; photo?: string; bio?: string; languages?: string[]; specialties?: string[]; linkedin?: string };

/** "Meet your counsellors" — renders nothing until team members are added in the admin panel. */
export function TeamSection() {
  const [team, setTeam] = useState<Member[]>([]);
  useEffect(() => { api.get("/team").then(setTeam).catch(() => setTeam([])); }, []);
  if (!team.length) return null;

  return (
    <section className="py-12">
      <div className="text-center mb-8">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest mb-2 bg-[#500000]/10" style={{ color: BRAND }}>Our team</span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>Meet your counsellors</h2>
        <p className="text-sm text-gray-500 mt-2">Real people who guide you from profile check to visa.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map(m => (
          <article key={m._id} className="bg-white rounded-3xl border border-[#500000]/10 p-6 text-center hover:shadow-[0_20px_40px_-20px_rgba(80,0,0,0.35)] transition-shadow">
            {m.photo ? (
              <OptimizedImage src={m.photo} alt={m.name} className="w-28 h-28 rounded-full object-cover object-top mx-auto ring-4 ring-[#500000]/10" />
            ) : (
              <div className="w-28 h-28 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold" style={{ background: `linear-gradient(135deg, ${BRAND}, #2A0008)` }}>{m.name.charAt(0)}</div>
            )}
            <h3 className="mt-4 font-bold text-gray-900 text-lg" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>{m.name}</h3>
            {m.role && <p className="text-sm font-medium" style={{ color: BRAND }}>{m.role}</p>}
            {m.bio && <p className="text-sm text-gray-600 leading-relaxed mt-3">{m.bio}</p>}
            {!!m.specialties?.length && (
              <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                {m.specialties.map(s => <span key={s} className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#500000]/[0.06]" style={{ color: BRAND }}>{s}</span>)}
              </div>
            )}
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-500">
              {!!m.languages?.length && <span className="flex items-center gap-1"><Languages size={13} /> {m.languages.join(", ")}</span>}
              {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-[#500000]" aria-label={`${m.name} on LinkedIn`}><Linkedin size={13} /> LinkedIn</a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Office address with a Google map — renders nothing until an address is set in the admin panel. */
export function OfficeMap() {
  const s = useSiteSettings();
  const embed = mapEmbedUrl(s);
  if (!s || !embed) return null;
  return (
    <section className="bg-white rounded-3xl border border-[#500000]/10 overflow-hidden grid md:grid-cols-[1fr_1.4fr]">
      <div className="p-6 md:p-8 flex flex-col justify-center gap-4">
        <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>Visit our office</h2>
        <p className="flex items-start gap-3 text-sm text-gray-700"><MapPin size={18} className="flex-shrink-0 mt-0.5" style={{ color: BRAND }} /><span><strong className="block text-gray-900">{s.officeName}</strong>{s.address}{s.city ? `, ${s.city}` : ""}</span></p>
        {s.hours && <p className="flex items-center gap-3 text-sm text-gray-700"><Clock size={18} style={{ color: BRAND }} /> {s.hours}</p>}
        <a href={mapLinkUrl(s)} target="_blank" rel="noopener noreferrer" className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-semibold" style={{ backgroundColor: BRAND }}><Navigation size={15} /> Get directions</a>
      </div>
      <iframe title="RizQara office location" src={embed} className="w-full h-72 md:h-full min-h-72 border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </section>
  );
}
