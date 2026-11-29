import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { Compass, Home, GraduationCap, Newspaper, MessageCircle, RotateCcw } from "lucide-react";
import { SEO } from "../components/SEO";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";

const BRAND = "#500000";

const suggestions = [
  { to: "/", label: "Home", icon: Home },
  { to: "/scholarships", label: "Scholarships", icon: GraduationCap },
  { to: "/blog", label: "Blog", icon: Newspaper },
  { to: "/contact", label: "Contact us", icon: MessageCircle },
];

function NotFoundContent({ title, message, showRetry = false }: { title: string; message: string; showRetry?: boolean }) {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16" style={{ backgroundColor: "#FDF5F7" }}>
      <SEO title={`${title} | RizQara Global Education`} description={message} noIndex />
      <div className="max-w-xl w-full text-center">
        <div className="relative mx-auto mb-6 w-28 h-28">
          <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ backgroundColor: BRAND }} />
          <div className="relative w-28 h-28 rounded-full flex items-center justify-center text-white shadow-xl" style={{ background: `linear-gradient(135deg, ${BRAND}, #2A0008)` }}>
            <Compass size={48} strokeWidth={1.6} />
          </div>
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] mb-2" style={{ color: BRAND }}>{showRetry ? "Something went wrong" : "Error 404"}</p>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3" style={{ fontFamily: "Poppins, Inter, sans-serif" }}>{title}</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">{message}</p>

        {showRetry && (
          <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 mb-6 px-6 py-3 rounded-full text-white text-sm font-semibold" style={{ backgroundColor: BRAND }}>
            <RotateCcw size={15} /> Try again
          </button>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {suggestions.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-[#500000]/10 hover:border-[#500000]/30 hover:shadow-md transition-all text-sm font-semibold text-gray-700 hover:text-[#500000]">
              <Icon size={20} style={{ color: BRAND }} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Shown for any URL that doesn't match a page (rendered inside the normal layout). */
export function NotFoundPage() {
  return (
    <NotFoundContent
      title="Page not found"
      message="The page you're looking for may have moved or no longer exists — for example, a scholarship whose deadline has passed. Try one of these instead."
    />
  );
}

/** Router error boundary: unknown URLs outside the main layout, and unexpected crashes. */
export function RouteErrorPage() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  if (!is404) console.error(error);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {is404 ? (
          <NotFoundContent title="Page not found" message="The page you're looking for may have moved or no longer exists. Try one of these instead." />
        ) : (
          <NotFoundContent title="We hit a snag" message="This page couldn't load properly. Please try again — if it keeps happening, contact us and we'll fix it." showRetry />
        )}
      </main>
      <Footer />
    </div>
  );
}
