import { useEffect, useMemo, useRef, useState } from "react";
import { Globe, ChevronDown, Search, Check } from "lucide-react";
import { ALL_LANGUAGES, OTHER_LANGUAGES, POPULAR_LANGUAGES, type Language } from "../../data/languages";
import { getCurrentLanguage, setLanguage } from "../../services/translate";

/**
 * Site-wide language picker. `variant="bar"` sits in the maroon top bar; `variant="menu"` is for the mobile menu.
 * Marked notranslate so the picker itself always stays readable.
 */
export function LanguageSwitcher({ variant = "bar" }: { variant?: "bar" | "menu" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const current = getCurrentLanguage();
  const currentLang = ALL_LANGUAGES.find(l => l.code === current) || POPULAR_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const q = query.trim().toLowerCase();
  const match = (l: Language) => !q || l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.toLowerCase() === q;
  const popular = useMemo(() => POPULAR_LANGUAGES.filter(match), [q]);
  const others = useMemo(() => OTHER_LANGUAGES.filter(match), [q]);

  const Item = ({ l }: { l: Language }) => (
    <button
      type="button"
      onClick={() => setLanguage(l.code)}
      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-sm transition-colors ${l.code === current ? "bg-[#500000]/[0.06] text-[#500000]" : "text-gray-700 hover:bg-gray-50"}`}
      lang={l.code}
    >
      <span className="min-w-0">
        <span className="font-medium">{l.native}</span>
        {l.native !== l.name && <span className="ml-2 text-xs text-gray-400">{l.name}</span>}
      </span>
      {l.code === current && <Check size={14} className="flex-shrink-0" />}
    </button>
  );

  const triggerClass = variant === "bar"
    ? "flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white transition-colors"
    : "flex w-full min-h-11 items-center justify-between rounded-xl px-4 text-[15px] font-medium text-gray-800 hover:bg-[#FFF6F9]";

  return (
    <div ref={ref} className="relative notranslate" translate="no">
      <button type="button" onClick={() => setOpen(o => !o)} className={triggerClass} aria-expanded={open} aria-label={`Language: ${currentLang.name}. Change language`}>
        <span className="flex items-center gap-1.5">
          <Globe size={variant === "bar" ? 12 : 16} />
          {variant === "bar" ? currentLang.native : `Language · ${currentLang.native}`}
        </span>
        <ChevronDown size={variant === "bar" ? 12 : 16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className={`${variant === "bar" ? "absolute right-0 top-full mt-2 w-72" : "mt-2 w-full"} z-[60] bg-white rounded-2xl shadow-xl border border-[#500000]/15 overflow-hidden`}>
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                autoFocus={variant === "bar"}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search 100+ languages…"
                className="w-full pl-8 pr-3 py-2 text-sm rounded-lg bg-gray-50 border border-transparent focus:outline-none focus:border-[#500000]/30 text-gray-800"
              />
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5">
            {popular.length > 0 && <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Popular</p>}
            {popular.map(l => <Item key={l.code} l={l} />)}
            {others.length > 0 && <p className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">All languages</p>}
            {others.map(l => <Item key={l.code} l={l} />)}
            {!popular.length && !others.length && <p className="px-3 py-6 text-center text-sm text-gray-400">No language found</p>}
          </div>
          <p className="px-3 py-2 text-[10px] text-gray-400 border-t border-gray-100">Automatic translation by Google · may not be perfect</p>
        </div>
      )}
    </div>
  );
}
