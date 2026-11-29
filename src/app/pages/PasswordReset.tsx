import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck, CheckCircle2 } from "lucide-react";
import { Logo } from "../components/layout/Logo";
import { SEO } from "../components/SEO";
import { api } from "../services/api";

const BRAND = "#500000";
const inputClass = "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#50000030]";

function Shell({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO title={`${title} | RizQara Global Education`} description="Reset your RizQara Global Education account password." noIndex />
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_-25px_rgba(80,0,0,0.35)] border border-[#500000]/10 p-8">
        <div className="flex items-center justify-between mb-8">
          <Logo size="sm" />
          <Link to="/login" className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#500000]"><ArrowLeft size={14} /> Back to login</Link>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const r = await api.post("/auth/forgot-password", { email });
      setSent(r.message);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell title="Forgot password">
      {sent ? (
        <div className="text-center">
          <MailCheck size={44} className="mx-auto mb-4" style={{ color: BRAND }} />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Check your email</h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">{sent}</p>
          <p className="text-xs text-gray-400">No email? Check your spam folder, or <button onClick={() => setSent("")} className="font-semibold underline" style={{ color: BRAND }}>try again</button>.</p>
        </div>
      ) : (
        <>
          <KeyRound size={36} className="mb-4" style={{ color: BRAND }} />
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Forgot your password?</h1>
          <p className="text-sm text-gray-500 mb-6">Enter your account email and we'll send you a link to choose a new one.</p>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" className={inputClass} autoFocus />
            </div>
            <button disabled={loading} className="w-full py-3 rounded-xl text-white text-sm font-semibold disabled:opacity-60" style={{ backgroundColor: BRAND }}>
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </>
      )}
    </Shell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";
  const email = params.get("email") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email, token, password });
      setDone(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err: any) {
      setError(err.message || "Could not reset password.");
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <Shell title="Reset password">
        <h1 className="text-xl font-bold text-gray-900 mb-2">This link is incomplete</h1>
        <p className="text-sm text-gray-500 mb-6">Open the full link from your email, or request a new one.</p>
        <Link to="/forgot-password" className="inline-block px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: BRAND }}>Request a new link</Link>
      </Shell>
    );
  }

  return (
    <Shell title="Reset password">
      {done ? (
        <div className="text-center">
          <CheckCircle2 size={44} className="mx-auto mb-4 text-green-600" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Password updated</h1>
          <p className="text-sm text-gray-500">Taking you to the login page…</p>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Choose a new password</h1>
          <p className="text-sm text-gray-500 mb-6">For <span className="font-medium text-gray-700">{email}</span></p>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
              {error} {error.includes("expired") && <Link to="/forgot-password" className="font-semibold underline">Request a new link</Link>}
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">New password</label>
              <div className="relative">
                <input type={show ? "text" : "password"} required value={password} onChange={e => setPassword(e.target.value)} className={`${inputClass} pr-11`} autoFocus />
                <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" aria-label={show ? "Hide password" : "Show password"}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Confirm new password</label>
              <input type={show ? "text" : "password"} required value={confirm} onChange={e => setConfirm(e.target.value)} className={inputClass} />
            </div>
            <button disabled={loading} className="w-full py-3 rounded-xl text-white text-sm font-semibold disabled:opacity-60" style={{ backgroundColor: BRAND }}>
              {loading ? "Saving…" : "Update password"}
            </button>
          </form>
        </>
      )}
    </Shell>
  );
}
