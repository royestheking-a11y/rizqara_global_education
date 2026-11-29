import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Sparkles, Send, AlertCircle, MessageCircle, ArrowRight, RotateCcw, UserRound } from "lucide-react";
import { SEO } from "../components/SEO";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { track } from "../services/analytics";

type Msg = { role: "user" | "assistant"; content: string; scholarships?: { name: string; slug: string }[] };

const BRAND = "#500000";
const STARTERS = [
  "Which fully funded scholarships can I apply to without IELTS?",
  "My HSC GPA is 5.00 — which bachelor's scholarships fit me?",
  "What documents do I need for Türkiye Burslari?",
  "Which deadlines are coming up this month?",
  "Compare the Swedish Institute and Uppsala scholarships",
];

/** Renders **bold** and "- " / "• " / "1. " list lines. Text is never injected as HTML. */
function RichText({ text }: { text: string }) {
  const inline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
    );
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(<ul key={blocks.length} className="my-2 space-y-1.5">{list.map((l, i) => <li key={i} className="flex gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: BRAND }} /><span>{inline(l)}</span></li>)}</ul>);
    list = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const item = line.match(/^(?:[-•*]|\d+[.)])\s+(.*)$/);
    if (item) { list.push(item[1]); continue; }
    flush();
    if (line) blocks.push(<p key={blocks.length} className="my-1.5">{inline(line.replace(/^#+\s*/, ""))}</p>);
  }
  flush();
  return <>{blocks}</>;
}

export function AIGuidePage() {
  const { user, isLoggedIn } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || loading) return;
    setError("");
    track("ai_guide_question", { first: messages.length === 0 });
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages(m => [...m, { role: "user", content: question }]);
    setInput("");
    setLoading(true);
    try {
      const r = await api.post("/ai-guide/ask", { question, history });
      setUnavailable(false);
      setMessages(m => [...m, { role: "assistant", content: r.answer, scholarships: r.scholarships }]);
    } catch (err: any) {
      if (err.status === 503) setUnavailable(true);
      setError(err.message || "Something went wrong. Please try again.");
      setMessages(m => m.slice(0, -1));
      setInput(question);
    } finally {
      setLoading(false);
    }
  };

  const profileIncomplete = isLoggedIn && !(user as any)?.gpa;

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO
        title="AI Scholarship Guide | Personalized Matching by RizQara"
        description="Ask the RizQara AI Guide about scholarships, deadlines, documents and studying abroad. Answers are based on our up-to-date scholarship list."
        keywords="AI scholarship guide, scholarship chatbot, study abroad advice Bangladesh"
        canonical="/ai-guide"
      />
      <div style={{ background: `linear-gradient(135deg, ${BRAND}, #39000D)` }} className="pt-10 pb-16 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-white/10 flex items-center justify-center text-white"><Sparkles size={28} /></div>
          <h1 className="text-3xl font-bold text-white mb-2">RizQara AI Guide</h1>
          <p className="text-red-200 text-sm">Ask anything about scholarships, deadlines, documents or visas — in any language.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-8 pb-12">
        <div className="bg-white rounded-3xl shadow-[0_20px_50px_-25px_rgba(80,0,0,0.35)] border border-[#500000]/10 overflow-hidden">
          {/* Conversation */}
          <div className="p-5 sm:p-6 space-y-5 min-h-[320px] max-h-[62vh] overflow-y-auto">
            {messages.length === 0 && (
              <div>
                <p className="text-sm text-gray-600 mb-4">
                  Hi! I know every scholarship currently listed on RizQara.{" "}
                  {isLoggedIn ? "I'll use your saved profile to tailor my answers." : <>For answers tailored to you, <Link to="/login" className="font-semibold underline" style={{ color: BRAND }}>log in</Link> or tell me your GPA and IELTS status.</>}
                </p>
                <div className="flex flex-col gap-2">
                  {STARTERS.map(q => (
                    <button key={q} onClick={() => ask(q)} className="text-left px-4 py-2.5 rounded-xl border border-[#500000]/15 text-sm text-gray-700 hover:border-[#500000]/40 hover:bg-[#500000]/[0.03] transition-colors">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-br-md text-sm text-white whitespace-pre-wrap" style={{ backgroundColor: BRAND }}>{m.content}</div>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <span className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white" style={{ backgroundColor: BRAND }}><Sparkles size={15} /></span>
                <div className="min-w-0 flex-1">
                  <div className="px-4 py-3 rounded-2xl rounded-tl-md bg-gray-50 text-sm text-gray-700 leading-relaxed"><RichText text={m.content} /></div>
                  {!!m.scholarships?.length && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {m.scholarships.map(s => (
                        <Link key={s.slug} to={`/scholarships/${s.slug}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#500000]/20 hover:bg-[#500000] hover:text-white transition-colors" style={{ color: BRAND }}>
                          {s.name} <ArrowRight size={12} />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <span className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white" style={{ backgroundColor: BRAND }}><Sparkles size={15} /></span>
                <div className="px-4 py-3 rounded-2xl rounded-tl-md bg-gray-50 flex gap-1.5 items-center">
                  {[0, 1, 2].map(d => <span key={d} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${d * 150}ms` }} />)}
                </div>
              </div>
            )}

            {unavailable && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
                <p className="font-semibold mb-1">The AI Guide isn't available right now.</p>
                <p className="mb-3">Our advisors can answer your question directly — usually within a few hours.</p>
                <a href="https://wa.me/8801915342776" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-600 text-white text-xs font-semibold"><MessageCircle size={14} /> Chat on WhatsApp</a>
              </div>
            )}
            {error && !unavailable && <p className="text-sm text-red-600 flex items-center gap-2"><AlertCircle size={14} /> {error}</p>}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={e => { e.preventDefault(); ask(input); }} className="border-t border-gray-100 p-3 sm:p-4 flex items-end gap-2">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
              rows={1}
              maxLength={1000}
              placeholder='e.g. "CGPA 3.4, no IELTS — which master’s scholarships can I get in Europe?"'
              className="flex-1 resize-none max-h-32 px-4 py-3 rounded-2xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#500000]/40"
            />
            {messages.length > 0 && (
              <button type="button" onClick={() => { setMessages([]); setError(""); }} title="New conversation" className="w-11 h-11 rounded-full flex items-center justify-center text-gray-400 hover:text-[#500000] hover:bg-gray-50 flex-shrink-0" aria-label="Start a new conversation"><RotateCcw size={17} /></button>
            )}
            <button disabled={loading || !input.trim()} className="w-11 h-11 rounded-full flex items-center justify-center text-white disabled:opacity-40 flex-shrink-0" style={{ backgroundColor: BRAND }} aria-label="Send question"><Send size={17} /></button>
          </form>
        </div>

        {profileIncomplete && (
          <Link to="/dashboard/profile" className="mt-4 flex items-center gap-2 text-sm font-medium" style={{ color: BRAND }}><UserRound size={15} /> Add your GPA and IELTS status to your profile for better answers</Link>
        )}
        <p className="mt-4 text-xs text-gray-400 flex items-start gap-2"><AlertCircle size={13} className="mt-0.5 flex-shrink-0" /> AI answers can make mistakes. Always confirm deadlines and requirements on the official scholarship website before applying.</p>
      </div>
    </div>
  );
}
