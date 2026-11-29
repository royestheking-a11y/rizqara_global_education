// Whole-site machine translation via Google Website Translator.
// The chosen language is stored in Google's own `googtrans` cookie, so it persists across pages and visits.
// The script is only loaded when a non-English language is active, so English visitors pay nothing.
import { RTL_LANGUAGES } from "../data/languages";
import { track } from "./analytics";

declare global {
  interface Window {
    google?: any;
    googleTranslateInit?: () => void;
  }
}

const COOKIE = "googtrans";

function readCookie(name: string) {
  return document.cookie.split("; ").find(c => c.startsWith(name + "="))?.split("=")[1];
}

/** Current language code, e.g. "bn"; "en" when the site isn't translated. */
export function getCurrentLanguage(): string {
  const value = decodeURIComponent(readCookie(COOKIE) || "");
  return value.split("/")[2] || "en";
}

function writeCookie(value: string | null) {
  const host = location.hostname;
  // Google reads the cookie from the bare host and the parent domain; set/clear both.
  const domains = ["", host.includes(".") && !/^\d+\.\d+\.\d+\.\d+$/.test(host) ? `; domain=.${host.split(".").slice(-2).join(".")}` : ""];
  for (const d of domains) {
    document.cookie = value
      ? `${COOKIE}=${value}; path=/${d}; max-age=31536000`
      : `${COOKIE}=; path=/${d}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}

/** Switch the whole site to `code` ("en" restores the original). Reloads so every page is translated cleanly. */
export function setLanguage(code: string) {
  if (code === getCurrentLanguage()) return;
  track("language_change", { language: code });
  writeCookie(code === "en" ? null : `/en/${code}`);
  try { localStorage.setItem("rizqara-lang", code); } catch { /* storage may be blocked */ }
  location.reload();
}

let loaded = false;
/** Loads Google's translator if a non-English language is active. Safe to call more than once. */
export function initTranslation() {
  const lang = getCurrentLanguage();
  document.documentElement.dir = RTL_LANGUAGES.has(lang) ? "rtl" : "ltr";
  if (lang === "en" || loaded) return;
  loaded = true;

  const holder = document.createElement("div");
  holder.id = "google_translate_element";
  holder.style.display = "none";
  document.body.appendChild(holder);

  window.googleTranslateInit = () => {
    new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google_translate_element");
  };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateInit";
  script.async = true;
  document.body.appendChild(script);
}

/**
 * Google Translate wraps text in <font> tags, which makes React throw "removeChild/insertBefore: not a child"
 * when it later updates those nodes. This widely used patch makes those calls tolerant.
 */
export function patchDomForTranslation() {
  if (typeof Node !== "function" || (Node.prototype as any).__rqPatched) return;
  (Node.prototype as any).__rqPatched = true;
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insertBefore.call(this, node, ref) as T;
  };
}
