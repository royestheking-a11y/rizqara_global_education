import { Camera, ExternalLink } from "lucide-react";
import { SEO } from "../components/SEO";
import credits from "../data/photoCredits.json";

type Credit = { caption: string; source: string; author: string; license: string; licenseUrl: string };

const BRAND = "#500000";

// Photo credits required by the Creative Commons licences of the photos used on the site.
// Data is generated from ATTRIBUTIONS.md (see src/app/data/photoCredits.json).
export function PhotoCreditsPage() {
  const total = (credits as { items: Credit[] }[]).reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO
        title="Photo Credits | RizQara Global Education"
        description="Credits and licences for the photographs used on the RizQara Global Education website."
        canonical="/photo-credits"
      />
      <div style={{ background: `linear-gradient(135deg, ${BRAND}, #39000D)` }} className="py-12 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <Camera size={32} className="mx-auto text-white/70 mb-3" />
          <h1 className="text-3xl font-bold text-white mb-2">Photo Credits</h1>
          <p className="text-red-200 text-sm">Thank you to the {total} photographers whose work appears on this site.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <p className="text-sm text-gray-600 leading-relaxed">
          These photos come from Wikimedia Commons and are used under the licences shown. Displayed images may be resized,
          cropped or converted to WebP. Some interface components come from{" "}
          <a href="https://ui.shadcn.com/" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: BRAND }}>shadcn/ui</a> (MIT licence)
          and some illustrative photos from{" "}
          <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: BRAND }}>Unsplash</a>.
        </p>

        {(credits as { title: string; items: Credit[] }[]).map(group => (
          <section key={group.title} className="bg-white rounded-2xl border border-[#500000]/10 overflow-hidden">
            <h2 className="px-5 py-4 font-bold text-gray-900 border-b border-gray-100" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>{group.title}</h2>
            <ul className="divide-y divide-gray-100">
              {group.items.map(c => (
                <li key={c.source + c.caption} className="px-5 py-3 text-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <a href={c.source} target="_blank" rel="noopener noreferrer" className="flex-1 font-medium text-gray-800 hover:text-[#500000] inline-flex items-start gap-1.5">
                    {c.caption} <ExternalLink size={12} className="mt-1 flex-shrink-0 opacity-50" />
                  </a>
                  <span className="text-gray-500 sm:text-right">
                    by {c.author} ·{" "}
                    {c.licenseUrl ? (
                      <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: BRAND }}>{c.license}</a>
                    ) : c.license}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
