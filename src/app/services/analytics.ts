// Google Analytics 4 events (gtag is loaded in index.html). Safe no-op if blocked by an ad blocker.
declare global {
  interface Window { gtag?: (...args: any[]) => void }
}

export function track(event: string, params: Record<string, string | number | boolean | undefined> = {}) {
  try {
    window.gtag?.("event", event, { page_path: location.pathname, ...params });
  } catch { /* analytics must never break the site */ }
}

/**
 * One document-level listener that tags the clicks that matter for the business:
 * WhatsApp, phone, email, Apply buttons, Register, and outbound official-site links.
 */
export function initClickTracking() {
  document.addEventListener("click", e => {
    const el = (e.target as Element | null)?.closest?.("a, button");
    if (!el) return;
    const href = el.getAttribute("href") || "";
    const label = (el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 80);

    if (href.includes("wa.me") || href.includes("whatsapp")) return track("whatsapp_click", { label });
    if (href.startsWith("tel:")) return track("phone_click", { label });
    if (href.startsWith("mailto:")) return track("email_click", { label });
    if (/^(apply now|start application|apply with rizqara guidance)$/i.test(label)) return track("apply_click", { label });
    if (href === "/register" || /^register free$|^create (free|student) (account|profile)/i.test(label)) return track("sign_up_click", { label });
    if (/^(free profile check|request free profile check|get free profile check)$/i.test(label)) return track("profile_check_click", { label });
    if (el.tagName === "A" && /^https?:/.test(href) && !href.includes(location.host)) {
      return track("outbound_click", { link_domain: new URL(href).hostname, label });
    }
  }, { capture: true });
}
