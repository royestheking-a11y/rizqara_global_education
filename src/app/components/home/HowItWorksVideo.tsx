import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  Play, Pause, RotateCcw, Check, Upload, FileText, Bell, Plane, ArrowRight,
  UserRound, Sparkles, FolderLock, MessagesSquare, LineChart, Stamp, ChevronLeft, ChevronRight,
} from "lucide-react";

/*
 * "How it works" explainer, played like a short screen recording of the student
 * dashboard. Every frame is drawn from the playhead time, so pause, seek and
 * chapter jumps are exact. The stage is designed at 640x400 and scaled to fit.
 */

const BRAND = "#500000";
const TINT = "#5000000D";
const HEADING = { fontFamily: "Poppins, Inter, system-ui, sans-serif" };

const W = 640;
const H = 400;
const CHROME = 34; // fake browser bar height inside the stage
const SCENE = 7; // seconds per step

const steps = [
  { title: "Create Student Profile", desc: "Add your academic info, target country, subject, budget and IELTS status.", path: "dashboard/profile", icon: UserRound },
  { title: "Get Scholarship Match", desc: "The system shows suitable scholarships with a match score based on your profile.", path: "scholarships", icon: Sparkles },
  { title: "Document Preparation", desc: "Upload passport, certificates, CV, SOP and recommendation letters to your secure vault.", path: "dashboard/documents", icon: FolderLock },
  { title: "Application Processing", desc: "Your RizQara advisor reviews everything, polishes your SOP & CV and submits the application.", path: "dashboard/messages", icon: MessagesSquare },
  { title: "Track Progress", desc: "Your dashboard shows live application status, with a notification at every stage.", path: "dashboard/applications", icon: LineChart },
  { title: "Visa & Pre-departure", desc: "Complete visa guidance, interview prep and pre-departure support until you fly.", path: "dashboard/visa", icon: Stamp },
];
const TOTAL = steps.length * SCENE;

// ─── animation helpers ───────────────────────────────────────────
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** 0→1 eased progress of an animation that starts at `start` and lasts `dur` seconds. */
const prog = (t: number, start: number, dur = 0.5) => easeOut(clamp((t - start) / dur));
const typed = (text: string, t: number, start: number, dur: number) => {
  const chars = Array.from(text);
  return chars.slice(0, Math.round(chars.length * clamp((t - start) / dur))).join("");
};
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Fades and lifts an element in at `start`. */
function Reveal({ t, start, children, dy = 10, style, className = "" }: { t: number; start: number; children: ReactNode; dy?: number; style?: React.CSSProperties; className?: string }) {
  const p = prog(t, start, 0.45);
  return (
    <div className={`absolute ${className}`} style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * dy}px)` }}>
      {children}
    </div>
  );
}

// ─── fake mouse pointer ──────────────────────────────────────────
type Key = { t: number; x: number; y: number };
function Cursor({ t, path, clicks = [] }: { t: number; path: Key[]; clicks?: number[] }) {
  let x = path[0].x, y = path[0].y;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = easeInOut((t - a.t) / (b.t - a.t || 1));
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k;
      break;
    }
    if (t > b.t) { x = b.x; y = b.y; }
  }
  const click = clicks.find(c => t >= c && t < c + 0.4);
  const cp = click !== undefined ? (t - click) / 0.4 : 0;
  const pressed = click !== undefined && cp < 0.35;
  return (
    <div className="absolute pointer-events-none z-30" style={{ left: x, top: y + CHROME }}>
      {click !== undefined && (
        <span
          className="absolute rounded-full"
          style={{ left: -16, top: -16, width: 32, height: 32, border: `2px solid ${BRAND}`, opacity: 1 - cp, transform: `scale(${0.4 + cp})` }}
        />
      )}
      <svg width="20" height="22" viewBox="0 0 20 22" style={{ transform: `scale(${pressed ? 0.85 : 1})`, transformOrigin: "2px 2px", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.3))" }}>
        <path d="M2 2 L2 18 L6.5 13.8 L9.5 20 L12.3 18.8 L9.4 12.6 L15.5 12.4 Z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Toast({ t, start, children, tone = "dark" }: { t: number; start: number; children: ReactNode; tone?: "dark" | "green" }) {
  const p = prog(t, start, 0.4);
  if (p <= 0) return null;
  return (
    <div
      className="absolute left-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-semibold shadow-lg whitespace-nowrap"
      style={{
        top: 10, transform: `translate(-50%, ${(1 - p) * -16}px)`, opacity: p,
        backgroundColor: tone === "green" ? "#ECFDF3" : "#111827", color: tone === "green" ? "#067647" : "#fff",
        border: tone === "green" ? "1px solid #ABEFC6" : "none",
      }}
    >
      {children}
    </div>
  );
}

const Title = ({ children }: { children: ReactNode }) => (
  <div className="absolute left-6 top-[18px] text-[17px] font-bold text-gray-900" style={HEADING}>{children}</div>
);

const Tick = ({ on, size = 18 }: { on: number; size?: number }) => (
  <span
    className="flex items-center justify-center rounded-full flex-shrink-0 transition-colors"
    style={{ width: size, height: size, backgroundColor: on >= 1 ? "#12B76A" : "#fff", border: on >= 1 ? "none" : "1.5px solid #D0D5DD" }}
  >
    {on >= 1 && <Check size={size * 0.62} color="#fff" strokeWidth={3.5} style={{ transform: `scale(${on})` }} />}
  </span>
);

// ─── Scene 1: profile ────────────────────────────────────────────
const profileFields = [
  ["Education level", "HSC (Science)"],
  ["GPA", "5.00 / 5.00"],
  ["Target country", "Türkiye"],
  ["Subject", "Computer Science"],
  ["Budget", "Fully funded only"],
  ["IELTS status", "No IELTS yet"],
];
function SceneProfile({ t }: { t: number }) {
  const fieldStart = (i: number) => 0.6 + i * 0.72;
  const fieldPos = (i: number) => ({ x: 24 + (i % 2) * 304, y: 68 + Math.floor(i / 2) * 74 });
  const done = profileFields.reduce((n, _, i) => n + clamp((t - fieldStart(i)) / 0.55), 0);
  const pct = Math.round((done / profileFields.length) * 100);
  const saved = t >= 5.55;

  const path: Key[] = [{ t: 0, x: 540, y: 300 }];
  profileFields.forEach((_, i) => {
    const p = fieldPos(i);
    path.push({ t: fieldStart(i) - 0.05, x: p.x + 170, y: p.y + 36 });
  });
  path.push({ t: 4.9, x: fieldPos(5).x + 170, y: fieldPos(5).y + 36 }, { t: 5.4, x: 546, y: 322 });

  return (
    <>
      <Title>Create your student profile</Title>
      <div className="absolute right-6 top-[16px] w-[176px]">
        <div className="flex justify-between text-[11px] text-gray-500 mb-1.5"><span>Profile completion</span><span className="font-bold" style={{ color: BRAND }}>{pct}%</span></div>
        <div className="h-[6px] rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: BRAND }} /></div>
      </div>

      {profileFields.map(([label, value], i) => {
        const p = fieldPos(i);
        const active = t >= fieldStart(i) - 0.05 && t < fieldStart(i) + 0.7;
        const text = typed(value, t, fieldStart(i), 0.55);
        return (
          <div key={label} className="absolute" style={{ left: p.x, top: p.y, width: 288 }}>
            <div className="text-[11px] font-medium text-gray-500 mb-1">{label}</div>
            <div
              className="h-[38px] rounded-xl px-3 flex items-center text-[13.5px] text-gray-900 bg-white"
              style={{ border: `1.5px solid ${active ? BRAND : "#E5E7EB"}`, boxShadow: active ? `0 0 0 3px ${BRAND}14` : "none" }}
            >
              {text || <span className="text-gray-300">Select…</span>}
              {active && text.length < value.length && <span className="w-[1.5px] h-4 ml-0.5 animate-pulse" style={{ backgroundColor: BRAND }} />}
            </div>
          </div>
        );
      })}

      <div
        className="absolute flex items-center justify-center gap-2 rounded-xl text-white text-[13px] font-semibold"
        style={{ left: 476, top: 302, width: 140, height: 40, backgroundColor: saved ? "#12B76A" : BRAND, transform: `scale(${t >= 5.5 && t < 5.65 ? 0.95 : 1})` }}
      >
        {saved ? <><Check size={15} strokeWidth={3} /> Saved</> : "Save profile"}
      </div>
      <div className="absolute left-6 top-[312px] text-[11.5px] text-gray-400">Takes about 2 minutes · you can edit any time</div>

      <Toast t={t} start={5.7} tone="green"><Check size={14} strokeWidth={3} /> Profile saved — finding your matches…</Toast>
      <Cursor t={t} path={path} clicks={[...profileFields.map((_, i) => fieldStart(i)), 5.5]} />
    </>
  );
}

// ─── Scene 2: scholarship match ──────────────────────────────────
const matches = [
  { code: "TR", color: "#E30A17", name: "Türkiye Burslari 2027", meta: "Türkiye · Fully funded · No IELTS", score: 96 },
  { code: "HU", color: "#477050", name: "Stipendium Hungaricum", meta: "Hungary · Fully funded", score: 89 },
  { code: "DE", color: "#1F2937", name: "DAAD EPOS Scholarship", meta: "Germany · Monthly stipend", score: 82 },
];
function SceneMatch({ t }: { t: number }) {
  const applied = t >= 4.55;
  const btn = { x: 24 + 592 - 18 - 92, y: 64 + 24 };
  return (
    <>
      <Title>Scholarships matched to your profile</Title>
      <Reveal t={t} start={0.3} dy={6} style={{ right: 24, top: 18 }}>
        <span className="px-3 py-1 rounded-full text-[11px] font-semibold" style={{ backgroundColor: TINT, color: BRAND }}>3 strong matches</span>
      </Reveal>

      {matches.map((m, i) => {
        const y = 64 + i * 92;
        const fill = prog(t, 1.1 + i * 0.35, 1.3);
        const highlight = i === 0 && t >= 3.4;
        return (
          <Reveal key={m.name} t={t} start={0.5 + i * 0.35} style={{ left: 24, top: y, width: 592 }}>
            <div
              className="h-[80px] rounded-2xl bg-white flex items-center px-4 gap-3.5"
              style={{ border: `1.5px solid ${highlight ? BRAND : "#EEF0F3"}`, boxShadow: highlight ? "0 8px 24px -10px rgba(80,0,0,.35)" : "0 1px 2px rgba(0,0,0,.04)" }}
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[12px] font-bold" style={{ backgroundColor: m.color }}>{m.code}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-bold text-gray-900" style={HEADING}>{m.name}</div>
                <div className="text-[11.5px] text-gray-500 mt-0.5">{m.meta}</div>
              </div>
              <div className="w-[130px]">
                <div className="flex justify-between items-baseline text-[11px] text-gray-500 mb-1">
                  <span>Match</span><span className="text-[15px] font-black" style={{ color: BRAND }}>{Math.round(m.score * fill)}%</span>
                </div>
                <div className="h-[6px] rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${m.score * fill}%`, backgroundColor: BRAND }} /></div>
              </div>
              {i === 0 ? (
                <span
                  className="w-[92px] h-[32px] rounded-lg flex items-center justify-center gap-1 text-[12px] font-semibold text-white"
                  style={{ backgroundColor: applied ? "#12B76A" : BRAND, transform: `scale(${t >= 4.5 && t < 4.65 ? 0.94 : 1})` }}
                >
                  {applied ? <><Check size={13} strokeWidth={3} /> Applied</> : "Apply now"}
                </span>
              ) : (
                <span className="w-[92px] h-[32px] rounded-lg flex items-center justify-center text-[12px] font-semibold" style={{ border: `1.5px solid ${BRAND}40`, color: BRAND }}>Details</span>
              )}
            </div>
          </Reveal>
        );
      })}

      <Toast t={t} start={4.75}><Check size={14} strokeWidth={3} /> Application started for Türkiye Burslari</Toast>
      <Cursor t={t} path={[{ t: 0, x: 330, y: 340 }, { t: 3.3, x: 330, y: 300 }, { t: 4.2, x: btn.x + 50, y: btn.y + 18 }]} clicks={[4.5]} />
    </>
  );
}

// ─── Scene 3: documents ──────────────────────────────────────────
const docs = ["Passport", "SSC Certificate", "HSC Certificate", "CV / Resume", "SOP / Motivation Letter", "Recommendation Letter"];
function SceneDocs({ t }: { t: number }) {
  const start = (i: number) => 0.7 + i * 0.75;
  const pos = (i: number) => ({ x: 24 + (i % 2) * 304, y: 64 + Math.floor(i / 2) * 78 });
  const uploaded = docs.filter((_, i) => t >= start(i) + 0.6).length;
  const path: Key[] = [{ t: 0, x: 330, y: 330 }];
  docs.forEach((_, i) => { const p = pos(i); path.push({ t: start(i) - 0.08, x: p.x + 250, y: p.y + 34 }); });

  return (
    <>
      <Title>Your secure document vault</Title>
      <div className="absolute right-6 top-[19px] text-[12px] text-gray-500">
        <span className="font-bold text-[14px]" style={{ color: uploaded === docs.length ? "#12B76A" : BRAND }}>{uploaded}</span> / {docs.length} required uploaded
      </div>

      {docs.map((d, i) => {
        const p = pos(i);
        const up = clamp((t - start(i)) / 0.6);
        const done = up >= 1;
        const busy = up > 0 && !done;
        return (
          <div key={d} className="absolute rounded-2xl bg-white flex items-center gap-3 px-3.5" style={{ left: p.x, top: p.y, width: 288, height: 66, border: `1.5px solid ${done ? "#ABEFC6" : "#EEF0F3"}` }}>
            <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: done ? "#ECFDF3" : TINT }}>
              {done ? <Check size={17} color="#12B76A" strokeWidth={3} /> : <FileText size={17} color={BRAND} />}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-semibold text-gray-900 truncate">{d}</div>
              {busy ? (
                <div className="h-[5px] mt-1.5 rounded-full bg-gray-100 overflow-hidden w-[120px]"><div className="h-full rounded-full" style={{ width: `${up * 100}%`, backgroundColor: BRAND }} /></div>
              ) : (
                <div className="text-[10.5px] mt-0.5" style={{ color: done ? "#067647" : "#9CA3AF" }}>{done ? "Uploaded · pending review" : "Not uploaded"}</div>
              )}
            </div>
            {!done && !busy && (
              <span className="flex items-center gap-1 px-2.5 h-[26px] rounded-lg text-[11px] font-semibold text-white" style={{ backgroundColor: BRAND }}><Upload size={11} /> Upload</span>
            )}
          </div>
        );
      })}

      <div className="absolute left-6 top-[306px] text-[11.5px] text-gray-400">PDF, JPG or PNG · max 2 MB each · only you and your advisor can see them</div>
      <Toast t={t} start={5.5} tone="green"><Check size={14} strokeWidth={3} /> All required documents uploaded</Toast>
      <Cursor t={t} path={path} clicks={docs.map((_, i) => start(i))} />
    </>
  );
}

// ─── Scene 4: processing with advisor ────────────────────────────
const checklist = [
  { label: "Documents reviewed", at: 1.0 },
  { label: "SOP & CV polished", at: 2.4 },
  { label: "Application form filled", at: 3.5 },
  { label: "Final review by team", at: 4.5 },
  { label: "Submitted to university", at: 5.4 },
];
const statusAt = (t: number) =>
  t >= 5.4 ? ["Submitted", "#ECFDF3", "#067647"] :
  t >= 3.5 ? ["Application Form Started", "#EFF8FF", "#175CD3"] :
  t >= 2.4 ? ["SOP/CV Preparing", "#F4F3FF", "#5925DC"] :
  ["Document Checking", "#FFFAEB", "#B54708"];

function Bubble({ t, start, me, children }: { t: number; start: number; me?: boolean; children: ReactNode }) {
  const p = prog(t, start, 0.4);
  if (p <= 0) return null;
  return (
    <div className={`flex ${me ? "justify-end" : ""}`} style={{ opacity: p, transform: `translateY(${(1 - p) * 8}px)` }}>
      <div
        className={`max-w-[250px] px-3 py-2 text-[12px] leading-snug ${me ? "rounded-2xl rounded-br-md text-white" : "rounded-2xl rounded-bl-md text-gray-800 bg-gray-100"}`}
        style={me ? { backgroundColor: BRAND } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
const TypingDots = ({ show }: { show: boolean }) =>
  show ? (
    <div className="flex gap-1 px-3 py-2.5 rounded-2xl rounded-bl-md bg-gray-100 w-fit">
      {[0, 1, 2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />)}
    </div>
  ) : null;

function SceneProcess({ t }: { t: number }) {
  const [status, bg, fg] = statusAt(t);
  return (
    <>
      <div className="absolute rounded-2xl bg-white" style={{ left: 24, top: 18, width: 336, height: 328, border: "1.5px solid #EEF0F3" }}>
        <div className="flex items-center gap-2.5 px-4 h-[54px] border-b border-gray-100">
          <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold" style={{ backgroundColor: BRAND }}>RA</span>
          <div>
            <div className="text-[13px] font-bold text-gray-900">Your RizQara Advisor</div>
            <div className="text-[10.5px] text-green-600 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Online</div>
          </div>
        </div>
        <div className="p-3.5 flex flex-col gap-2">
          <TypingDots show={t >= 0.2 && t < 0.7} />
          <Bubble t={t} start={0.7}>Hi! I've reviewed all your documents 👍</Bubble>
          <TypingDots show={t >= 1.3 && t < 1.9} />
          <Bubble t={t} start={1.9}>I'm polishing your SOP & CV now, then I'll fill in the Türkiye Burslari form for you.</Bubble>
          <Bubble t={t} start={3.1} me>That's great, thank you! 🙏</Bubble>
          <TypingDots show={t >= 4.2 && t < 4.9} />
          <Bubble t={t} start={4.9}>Done ✅ Your application is submitted. I'll update you here.</Bubble>
        </div>
      </div>

      <div className="absolute rounded-2xl bg-white p-4" style={{ left: 376, top: 18, width: 240, height: 328, border: "1.5px solid #EEF0F3" }}>
        <div className="text-[13px] font-bold text-gray-900 mb-3" style={HEADING}>Application checklist</div>
        <div className="flex flex-col gap-3">
          {checklist.map(c => {
            const on = prog(t, c.at, 0.3);
            return (
              <div key={c.label} className="flex items-center gap-2.5">
                <Tick on={on} />
                <span className="text-[12px]" style={{ color: on >= 1 ? "#111827" : "#9CA3AF", fontWeight: on >= 1 ? 600 : 400 }}>{c.label}</span>
              </div>
            );
          })}
        </div>
        <div className="absolute left-4 right-4 bottom-4">
          <div className="text-[10.5px] text-gray-400 mb-1.5">Current status</div>
          <span className="inline-block px-3 py-1.5 rounded-full text-[11.5px] font-bold" style={{ backgroundColor: bg, color: fg }}>{status}</span>
        </div>
      </div>
    </>
  );
}

// ─── Scene 5: tracking ───────────────────────────────────────────
const stages = ["Profile Received", "Document Checking", "SOP/CV Preparing", "Submitted", "Interview Stage", "Visa Guidance"];
function SceneTrack({ t }: { t: number }) {
  const x0 = 64, x1 = 576, gap = (x1 - x0) / (stages.length - 1);
  const reach = 4 * prog(t, 0.5, 3.4); // fills up to "Interview Stage"
  const lineY = 150;
  const progressPct = Math.round(20 + reach * 12.5);
  return (
    <>
      <Title>Application tracker</Title>
      <div className="absolute left-6 top-[46px] text-[12px] text-gray-500">Türkiye Burslari 2027 · Computer Science (BSc)</div>
      <div className="absolute right-6 top-[18px] w-9 h-9 rounded-full flex items-center justify-center bg-gray-50 border border-gray-100">
        <Bell size={16} color={BRAND} />
        {t >= 4.2 && <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />}
      </div>

      <div className="absolute rounded-full bg-gray-100" style={{ left: x0, top: lineY - 2, width: x1 - x0, height: 4 }} />
      <div className="absolute rounded-full" style={{ left: x0, top: lineY - 2, width: reach * gap, height: 4, backgroundColor: BRAND }} />
      {stages.map((s, i) => {
        const x = x0 + i * gap;
        const reached = reach >= i - 0.02;
        const current = i === 4 && reach >= 3.98;
        return (
          <div key={s} className="absolute" style={{ left: x, top: lineY }}>
            {current && <span className="absolute rounded-full animate-ping" style={{ left: -13, top: -13, width: 26, height: 26, backgroundColor: `${BRAND}30` }} />}
            <span
              className="absolute rounded-full flex items-center justify-center"
              style={{ left: -11, top: -11, width: 22, height: 22, backgroundColor: reached ? BRAND : "#fff", border: reached ? "none" : "2px solid #D0D5DD" }}
            >
              {reached && !current && <Check size={12} color="#fff" strokeWidth={3.5} />}
              {current && <span className="w-2 h-2 rounded-full bg-white" />}
            </span>
            <div className="absolute text-center text-[10.5px] leading-tight" style={{ left: -45, top: 20, width: 90, color: reached ? "#111827" : "#9CA3AF", fontWeight: current ? 700 : 500 }}>{s}</div>
          </div>
        );
      })}

      {[
        ["Overall progress", `${progressPct}%`],
        ["Next step", reach >= 3.98 ? "Interview prep" : "In review"],
        ["Advisor reply time", "< 2 hours"],
      ].map(([k, v], i) => (
        <Reveal key={k} t={t} start={0.8 + i * 0.25} style={{ left: 24 + i * 200, top: 236, width: 188 }}>
          <div className="rounded-2xl px-4 py-3 bg-white" style={{ border: "1.5px solid #EEF0F3" }}>
            <div className="text-[10.5px] text-gray-500">{k}</div>
            <div className="text-[16px] font-bold mt-0.5" style={{ color: BRAND, ...HEADING }}>{v}</div>
          </div>
        </Reveal>
      ))}

      {(() => {
        const p = prog(t, 4.3, 0.45);
        if (p <= 0) return null;
        return (
          <div className="absolute z-20 rounded-2xl bg-white shadow-xl p-3 flex gap-3" style={{ right: 24, top: 64, width: 270, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, border: "1px solid #EEF0F3" }}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: TINT }}><Bell size={15} color={BRAND} /></span>
            <div>
              <div className="text-[12px] font-bold text-gray-900">Status updated: Interview Stage</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Interview on 12 Jan, 10:00 AM. Your advisor will prepare you.</div>
            </div>
          </div>
        );
      })()}
      <Cursor t={t} path={[{ t: 0, x: 420, y: 330 }, { t: 4.6, x: 420, y: 320 }, { t: 5.3, x: 560, y: 96 }]} clicks={[5.5]} />
    </>
  );
}

// ─── Scene 6: visa ───────────────────────────────────────────────
const visaItems = ["Visa document checklist", "Embassy appointment booked", "Mock visa interview", "Flight & accommodation guidance", "Pre-departure briefing"];
const confetti = Array.from({ length: 26 }, (_, i) => ({
  x: 330 + ((i * 37) % 280), delay: (i % 7) * 0.12, speed: 70 + ((i * 53) % 60),
  color: ["#500000", "#F79009", "#12B76A", "#2E90FA", "#EE46BC"][i % 5], rot: (i * 47) % 360,
}));
function SceneVisa({ t }: { t: number }) {
  const card = prog(t, 3.3, 0.5);
  const fly = clamp((t - 3.8) / 1.6);
  // Plane follows a gentle arc across the boarding pass.
  const px = 20 + fly * 196, py = 30 - Math.sin(fly * Math.PI) * 22;
  return (
    <>
      <div className="absolute rounded-2xl bg-white p-4" style={{ left: 24, top: 18, width: 276, height: 328, border: "1.5px solid #EEF0F3" }}>
        <div className="text-[14px] font-bold text-gray-900" style={HEADING}>Visa & pre-departure</div>
        <div className="text-[11px] text-gray-500 mb-4">Guided by your advisor, step by step</div>
        <div className="flex flex-col gap-3.5">
          {visaItems.map((v, i) => {
            const on = prog(t, 0.5 + i * 0.55, 0.3);
            return (
              <div key={v} className="flex items-center gap-2.5">
                <Tick on={on} size={20} />
                <span className="text-[12.5px]" style={{ color: on >= 1 ? "#111827" : "#9CA3AF", fontWeight: on >= 1 ? 600 : 400 }}>{v}</span>
              </div>
            );
          })}
        </div>
      </div>

      {card > 0 && (
        <div className="absolute rounded-3xl overflow-hidden shadow-2xl" style={{ left: 320, top: 40, width: 296, opacity: card, transform: `scale(${0.85 + card * 0.15})`, transformOrigin: "center", background: `linear-gradient(135deg, ${BRAND}, #39000D)` }}>
          <div className="p-5 text-white">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-white/70"><Stamp size={13} /> Visa approved</div>
            <div className="text-[22px] font-bold mt-1" style={HEADING}>Welcome to Türkiye!</div>
            <div className="relative mt-5 h-[60px]">
              <div className="absolute left-0 top-0 text-[24px] font-black" style={HEADING}>DAC</div>
              <div className="absolute right-0 top-0 text-[24px] font-black text-right" style={HEADING}>IST</div>
              <div className="absolute left-0 top-[34px] text-[10px] text-white/70">Dhaka</div>
              <div className="absolute right-0 top-[34px] text-[10px] text-white/70">Istanbul</div>
              <svg className="absolute" style={{ left: 64, top: 0 }} width="128" height="40"><path d="M4 34 Q64 -6 124 34" stroke="rgba(255,255,255,.35)" strokeDasharray="4 4" fill="none" /></svg>
              <Plane size={18} className="absolute" style={{ left: 64 + px * 0.55, top: py - 4, transform: `rotate(${(fly - 0.5) * 50 + 45}deg)` }} />
            </div>
          </div>
          <div className="bg-white px-5 py-3 flex justify-between text-[11px]">
            <div><div className="text-gray-400">Student</div><div className="font-bold text-gray-900">Rahim Ahmed</div></div>
            <div><div className="text-gray-400">Intake</div><div className="font-bold text-gray-900">Sep 2027</div></div>
            <div><div className="text-gray-400">Funding</div><div className="font-bold text-green-600">100%</div></div>
          </div>
        </div>
      )}

      {t >= 3.6 && confetti.map((c, i) => {
        const ct = t - 3.6 - c.delay;
        if (ct < 0) return null;
        return <span key={i} className="absolute w-[6px] h-[10px] rounded-[1px]" style={{ left: c.x, top: 20 + ct * c.speed, backgroundColor: c.color, opacity: clamp(1 - ct / 3), transform: `rotate(${c.rot + ct * 200}deg)` }} />;
      })}

      <Reveal t={t} start={4.6} style={{ left: 320, top: 286, width: 296 }}>
        <div className="text-center text-[12px] text-gray-500">From profile to plane — <span className="font-semibold" style={{ color: BRAND }}>RizQara stays with you</span></div>
      </Reveal>
    </>
  );
}

const scenes = [SceneProfile, SceneMatch, SceneDocs, SceneProcess, SceneTrack, SceneVisa];

// ─── Player ──────────────────────────────────────────────────────
export function HowItWorksVideo() {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(1);
  const startedOnce = useRef(false);
  const pausedByScroll = useRef(false);
  const stageBox = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const ended = time >= TOTAL;
  const step = Math.min(steps.length - 1, Math.floor(time / SCENE));
  const sceneT = ended ? SCENE : time - step * SCENE;
  const Scene = scenes[step];

  // Scale the 640x400 stage to the available width.
  useEffect(() => {
    const el = stageBox.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Playback clock.
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      // Follow real time even on slow devices; cap big gaps (e.g. after the tab was in the background).
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      setTime(prev => {
        const next = prev + dt;
        if (next >= TOTAL) { setPlaying(false); return TOTAL; }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Autoplay when scrolled into view (unless the visitor paused or prefers reduced motion); pause when out of view.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.45) {
        // First time in view: autoplay. Later: resume only if it was playing when it scrolled away.
        if (!startedOnce.current ? !reduce : pausedByScroll.current) {
          startedOnce.current = true;
          pausedByScroll.current = false;
          setPlaying(true);
        }
      } else if (!e.isIntersecting) {
        setPlaying(p => { if (p) pausedByScroll.current = true; return false; });
      }
    }, { threshold: [0, 0.45] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    if (ended) { setTime(0); setPlaying(true); return; }
    setPlaying(!playing);
  };
  const jump = (i: number) => { setTime(i * SCENE + 0.001); setPlaying(true); startedOnce.current = true; };
  const seek = (e: React.MouseEvent | React.TouchEvent) => {
    const r = bar.current?.getBoundingClientRect();
    if (!r) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const frac = clamp((clientX - r.left) / r.width);
    if (frac >= 0.99) { setTime(TOTAL); setPlaying(false); } // dragging to the very end shows the end screen
    else setTime(frac * TOTAL);
  };

  const s = steps[step];

  return (
    <div ref={root} className="grid lg:grid-cols-[minmax(0,1fr)_290px] gap-6 lg:gap-8 items-stretch">
      {/* Player */}
      <div className="self-start rounded-[22px] p-[5px] shadow-[0_30px_60px_-30px_rgba(80,0,0,0.45)]" style={{ background: `linear-gradient(140deg, ${BRAND}, #2A0008)` }}>
        <div className="rounded-[17px] overflow-hidden bg-white">
          {/* Stage */}
          <div ref={stageBox} className="relative w-full cursor-pointer select-none" style={{ height: H * scale }} onClick={toggle} role="img" aria-label={`Step ${step + 1}: ${s.title}. ${s.desc}`}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})`, backgroundColor: "#FBF8F8" }}>
              {/* Fake browser bar */}
              <div className="absolute left-0 right-0 top-0 flex items-center gap-3 px-3.5 bg-white border-b border-gray-100" style={{ height: CHROME }}>
                <div className="flex gap-1.5">{["#FF5F57", "#FEBC2E", "#28C840"].map(c => <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }} />)}</div>
                <div className="flex-1 h-[22px] rounded-md bg-gray-50 border border-gray-100 flex items-center px-2.5 text-[10.5px] text-gray-500 truncate">
                  🔒 rizqaraglobaleducation.com/<span className="text-gray-800">{s.path}</span>
                </div>
                <span className="text-[10.5px] font-bold" style={{ color: BRAND }}>Step {step + 1}/6</span>
              </div>
              {/* Scene */}
              <div className="absolute left-0 right-0 bottom-0 overflow-hidden" style={{ top: CHROME }} key={step}>
                <div style={{ opacity: prog(sceneT, 0, 0.35) }}>
                  <Scene t={sceneT} />
                </div>
              </div>

            </div>

            {/* Start / end overlays sit outside the scaled stage so text and buttons stay full size on phones. */}
            {!playing && time === 0 && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-[2px]">
                <span className="w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-full flex items-center justify-center text-white shadow-xl" style={{ backgroundColor: BRAND }}><Play size={26} fill="#fff" className="ml-1" /></span>
                <span className="text-sm sm:text-[15px] font-bold text-gray-900" style={HEADING}>Watch how it works · 42 sec</span>
              </div>
            )}
            {ended && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-2 sm:gap-4 bg-white/90 backdrop-blur-sm text-center px-4 sm:px-10 cursor-default" onClick={e => e.stopPropagation()}>
                <div className="text-lg sm:text-2xl font-bold text-gray-900" style={HEADING}>Ready to start your journey?</div>
                <div className="hidden sm:block text-sm text-gray-500">Create your free profile and see your scholarship matches in minutes.</div>
                <div className="flex gap-2 sm:gap-3 mt-1">
                  <Link to="/register" className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-white text-[13px] sm:text-sm font-semibold" style={{ backgroundColor: BRAND }}>Create free profile <ArrowRight size={15} /></Link>
                  <button onClick={toggle} className="flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full text-[13px] sm:text-sm font-semibold border border-gray-200 text-gray-700 bg-white"><RotateCcw size={15} /> Replay</button>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 px-3 sm:px-4 py-3 border-t border-gray-100">
            <button onClick={toggle} className="w-9 h-9 rounded-full flex items-center justify-center text-white flex-shrink-0 hover:brightness-125 transition" style={{ backgroundColor: BRAND }} aria-label={ended ? "Replay" : playing ? "Pause" : "Play"}>
              {ended ? <RotateCcw size={15} /> : playing ? <Pause size={15} fill="#fff" /> : <Play size={15} fill="#fff" className="ml-0.5" />}
            </button>
            <div ref={bar} className="flex-1 flex gap-1 h-6 items-center cursor-pointer" onClick={seek} role="slider" aria-label="Video progress" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={Math.round(time)}>
              {steps.map((st, i) => {
                const fill = clamp((time - i * SCENE) / SCENE);
                return (
                  <div key={st.title} className="flex-1 h-[5px] rounded-full bg-gray-200 overflow-hidden" title={st.title}>
                    <div className="h-full rounded-full" style={{ width: `${fill * 100}%`, backgroundColor: BRAND }} />
                  </div>
                );
              })}
            </div>
            <span className="text-[12px] tabular-nums text-gray-500 flex-shrink-0">{fmt(time)} / {fmt(TOTAL)}</span>
          </div>
        </div>

        {/* Caption (mobile & tablet) */}
        <div className="lg:hidden px-3 pt-4 pb-2 text-white">
          <div className="flex items-center justify-between gap-3">
            <button onClick={() => jump(Math.max(0, step - 1))} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 disabled:opacity-30" disabled={step === 0} aria-label="Previous step"><ChevronLeft size={16} /></button>
            <div className="text-center">
              <div className="text-[11px] uppercase tracking-widest text-white/60">Step {step + 1} of 6</div>
              <div className="font-bold text-[16px] mt-0.5" style={HEADING}>{s.title}</div>
            </div>
            <button onClick={() => jump(Math.min(steps.length - 1, step + 1))} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 disabled:opacity-30" disabled={step === steps.length - 1} aria-label="Next step"><ChevronRight size={16} /></button>
          </div>
          <p className="text-[13px] text-white/75 text-center mt-2 leading-relaxed">{s.desc}</p>
        </div>
      </div>

      {/* Chapters (desktop) */}
      <ol className="hidden lg:flex flex-col justify-between gap-1 h-full">
        {steps.map((st, i) => {
          const active = i === step && !ended;
          const done = time >= (i + 1) * SCENE;
          const Icon = st.icon;
          return (
            <li key={st.title}>
              <button
                onClick={() => jump(i)}
                className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-2xl transition-all ${active ? "bg-white shadow-[0_8px_30px_-12px_rgba(80,0,0,0.35)] ring-1 ring-[#50000014]" : "hover:bg-gray-50"}`}
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{ backgroundColor: active ? BRAND : done ? TINT : "#F3F4F6", color: active ? "#fff" : done ? BRAND : "#6B7280" }}
                >
                  {done && !active ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2 min-h-9">
                    <span className="text-[11px] font-bold" style={{ color: active ? BRAND : "#9CA3AF" }}>0{i + 1}</span>
                    <span className={`text-[14px] font-bold ${active ? "text-gray-900" : "text-gray-700"}`} style={HEADING}>{st.title}</span>
                  </span>
                  {/* Only the playing step shows its description, so the list stays as tall as the video. */}
                  {active && <span className="block text-[12.5px] leading-relaxed mt-1 text-gray-600">{st.desc}</span>}
                  {active && (
                    <span className="block h-[3px] mt-2 rounded-full bg-gray-100 overflow-hidden">
                      <span className="block h-full rounded-full" style={{ width: `${(sceneT / SCENE) * 100}%`, backgroundColor: BRAND }} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
