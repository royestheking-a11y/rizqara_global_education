import { useEffect, useState } from "react";
import { api } from "../services/api";

export type SiteSettings = { officeName?: string; address?: string; city?: string; hours?: string; mapQuery?: string; phone?: string; email?: string };

let cache: SiteSettings | null = null;
let pending: Promise<SiteSettings> | null = null;

/** Office details managed in Admin → Team & Office. Fetched once per page load. */
export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings | null>(cache);
  useEffect(() => {
    if (cache) return;
    pending ||= api.get("/settings").then((s: SiteSettings) => (cache = s)).catch(() => (cache = {}));
    pending.then(setSettings);
  }, []);
  return settings;
}

/** Forget cached settings (after the admin saves new ones). */
export function resetSiteSettings() { cache = null; pending = null; }

export const mapEmbedUrl = (s?: SiteSettings | null) => {
  const q = s?.mapQuery || [s?.address, s?.city].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed` : "";
};
export const mapLinkUrl = (s?: SiteSettings | null) => {
  const q = s?.mapQuery || [s?.address, s?.city].filter(Boolean).join(", ");
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "";
};
