import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import {
  Search, Menu, X, Bell, ChevronDown, LogOut,
  LayoutDashboard, Shield, Phone, Mail, Clock, MessageCircle
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";

const BRAND = "#500000";
const ACTIVE_NAV = "bg-[linear-gradient(135deg,#650C20,#500000)] text-white";
const REGISTER = "bg-[linear-gradient(135deg,#60091D,#500000)] text-white hover:bg-[linear-gradient(135deg,#500000,#3D0000)]";

// Shown directly in the desktop bar.
const primaryLinks = [
  { label: "Home", path: "/" },
  { label: "Scholarships", path: "/scholarships" },
  { label: "Countries", path: "/countries" },
  { label: "Services", path: "/services" },
];

const resourceLinks = [
  { label: "AI Guide", path: "/ai-guide", desc: "Ask about studying abroad" },
  { label: "Blog", path: "/blog", desc: "Study abroad articles and guides" },
  { label: "Deadline Calendar", path: "/deadlines", desc: "Every open deadline, month by month" },
  { label: "Notice Board", path: "/notice", desc: "Deadlines & announcements" },
  { label: "Success Gallery", path: "/success-gallery", desc: "Our students' results" },
  { label: "FAQ", path: "/faq", desc: "Common questions answered" },
  { label: "About Us", path: "/about", desc: "Who we are" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const resourcesButtonRef = useRef<HTMLButtonElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname === path || location.pathname.startsWith(path + "/");
  const resourcesActive = resourceLinks.some(l => isActive(l.path));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMobileResourcesOpen(false);
    setUserMenuOpen(false);
    setResourcesOpen(false);
  }, [location]);

  // Close the Resources disclosure on outside click or Escape.
  useEffect(() => {
    if (!resourcesOpen) return;
    const onClick = (e: MouseEvent) => {
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node)) setResourcesOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && resourcesRef.current?.contains(document.activeElement)) {
        setResourcesOpen(false);
        resourcesButtonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [resourcesOpen]);

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/scholarships?q=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  // Desktop links sit in a soft track; the current page is a raised white tab.
  const navLinkClass = (active: boolean) =>
    `px-2.5 xl:px-4 py-2 text-[14px] rounded-full transition-all whitespace-nowrap ${
      active
        ? "bg-white text-[#500000] font-semibold shadow-[0_1px_2px_rgba(80,0,0,0.08),0_4px_12px_-4px_rgba(80,0,0,0.18)]"
        : "text-gray-600 font-medium hover:text-[#500000]"
    }`;

  return (
    <>
      {/* Top Info Bar */}
      <div style={{ backgroundColor: BRAND }} className="text-white text-xs hidden md:block">
        <div className="max-w-7xl mx-auto px-4 h-9 flex justify-between items-center">
          <div className="flex items-center gap-5 text-white/90">
            <a href="tel:+8801915342776" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone size={12} /> +880 1915-342776
            </a>
            <a href="mailto:rizqaraglobaleducation@gmail.com" className="hidden lg:flex items-center gap-1.5 hover:text-white transition-colors">
              <Mail size={12} /> rizqaraglobaleducation@gmail.com
            </a>
            <span className="hidden xl:flex items-center gap-1.5">
              <Clock size={12} /> Sat–Thu, 9 AM – 9 PM
            </span>
          </div>
          <div className="flex items-center gap-5">
            <LanguageSwitcher />
            <a
              href="https://wa.me/8801915342776"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-medium hover:text-white/80 transition-colors"
            >
              <MessageCircle size={12} /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={`sticky top-0 z-50 [&_a:focus-visible]:outline-2 [&_button:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-[#500000] [&_button:focus-visible]:outline-[#500000] bg-white/95 backdrop-blur transition-shadow duration-300 border-b ${
          scrolled ? "shadow-[0_4px_20px_-8px_rgba(0,0,0,0.15)] border-transparent" : "border-[#500000]/15"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between gap-2 xl:gap-4 h-16 lg:h-[72px]">

            {/* Logo */}
            <Link to="/" className="flex items-center min-w-0 flex-shrink" aria-label="RizQara Global Education home">
              <Logo size="md" className="max-[400px]:hidden" />
              <Logo size="sm" className="min-[401px]:hidden" />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-[#F7F2F3] ring-1 ring-[#500000]/[0.06]" aria-label="Main">
              {primaryLinks.map(link => (
                <Link key={link.path} to={link.path} className={navLinkClass(isActive(link.path))} aria-current={isActive(link.path) ? "page" : undefined}>
                  {link.label}
                </Link>
              ))}

              <div className="relative" ref={resourcesRef} onBlur={e => {
                if (!e.currentTarget.contains(e.relatedTarget)) setResourcesOpen(false);
              }}>
                <button
                  ref={resourcesButtonRef}
                  type="button"
                  onClick={() => setResourcesOpen(open => !open)}
                  className={`${navLinkClass(resourcesActive)} flex items-center gap-1`}
                  aria-expanded={resourcesOpen}
                >
                  Resources
                  <ChevronDown size={14} className={`transition-transform ${resourcesOpen ? "rotate-180" : ""}`} />
                </button>

                {resourcesOpen && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
                    <div className="w-64 bg-white rounded-2xl shadow-xl border border-[#500000]/15 p-2">
                      {resourceLinks.map(link => (
                        <Link
                          key={link.path}
                          to={link.path}
                          aria-current={isActive(link.path) ? "page" : undefined}
                          className={`block px-3 py-2.5 rounded-xl transition-colors ${isActive(link.path) ? "bg-[#F2E4EB]" : "hover:bg-[#FFF6F9]"}`}
                        >
                          <span className={`block text-sm font-medium ${isActive(link.path) ? "text-[#500000]" : "text-gray-800"}`}>{link.label}</span>
                          <span className="block text-xs text-gray-500 mt-0.5">{link.desc}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Link to="/contact" className={navLinkClass(isActive("/contact"))} aria-current={isActive("/contact") ? "page" : undefined}>
                Contact
              </Link>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(open => !open);
                }}
                className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${searchOpen ? "bg-[#F7F2F3] text-[#500000]" : "text-gray-600 hover:bg-[#F7F2F3] hover:text-[#500000]"}`}
                aria-label="Search scholarships"
                aria-expanded={searchOpen}
              >
                <Search size={18} />
              </button>

              {isLoggedIn && (
                <button className="hidden sm:flex w-10 h-10 items-center justify-center rounded-full hover:bg-[#FFF6F9] transition-colors relative" aria-label="Notifications">
                  <Bell size={18} className="text-gray-600" />
                  <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: BRAND }} />
                </button>
              )}

              {isLoggedIn ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1 sm:pr-2 rounded-full hover:bg-[#FFF6F9] transition-colors"
                    aria-expanded={userMenuOpen}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: BRAND }}>
                      {user?.name?.charAt(0) || "U"}
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[80px] truncate">{user?.name?.split(" ")[0]}</span>
                    <ChevronDown size={13} className="hidden sm:block text-gray-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#500000]/15 py-2 z-50">
                      <div className="px-4 py-3 border-b border-[#500000]/15">
                        <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{user?.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 text-xs rounded-full text-white font-medium" style={{ backgroundColor: BRAND }}>
                          {user?.role === "admin" ? "Admin" : "Student"}
                        </span>
                      </div>
                      {isAdmin ? (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FFF6F9] text-gray-700 transition-colors">
                          <Shield size={14} style={{ color: BRAND }} /> Admin Panel
                        </Link>
                      ) : (
                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FFF6F9] text-gray-700 transition-colors">
                          <LayoutDashboard size={14} style={{ color: BRAND }} /> My Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => { logout(); navigate("/"); }}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[#FFF6F9] text-gray-700 w-full transition-colors"
                      >
                        <LogOut size={14} className="text-red-500" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden lg:flex items-center">
                  <span className="w-px h-6 bg-[#500000]/15 mx-2 xl:mx-3" aria-hidden="true" />
                  <Link
                    to="/login"
                    className="inline-flex min-h-10 items-center px-3 xl:px-4 text-sm font-semibold text-gray-700 rounded-full hover:text-[#500000] transition-colors whitespace-nowrap"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex min-h-10 items-center px-5 text-sm font-semibold text-white rounded-full bg-[#500000] hover:bg-[#3D0000] shadow-[0_8px_18px_-8px_rgba(80,0,0,0.6)] transition-colors whitespace-nowrap"
                  >
                    Register Free
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setMobileResourcesOpen(false);
                  setMobileOpen(open => !open);
                }}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#FFF6F9] transition-colors"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={20} className="text-gray-700" /> : <Menu size={20} className="text-gray-700" />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#500000]/15 bg-white px-4 py-3">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === "Escape" && setSearchOpen(false)}
                  placeholder="Search scholarship, country, university, subject..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-full text-sm focus:outline-none focus:border-[#500000] focus:ring-2 focus:ring-[#50000015] transition-all"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 text-white text-sm font-semibold rounded-full hover:brightness-110 transition"
                style={{ backgroundColor: BRAND }}
              >
                Search
              </button>
              <button type="button" onClick={() => setSearchOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#FFF6F9] transition-colors" aria-label="Close search">
                <X size={16} className="text-gray-500" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#500000]/15 bg-white px-4 pt-3 pb-5 max-h-[calc(100dvh-4rem-1px)] md:max-h-[calc(100dvh-6.25rem-1px)] overflow-y-auto">
            <nav className="flex flex-col" aria-label="Mobile">
              {[...primaryLinks, { label: "Contact", path: "/contact" }].map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  className={`px-4 py-3 text-[15px] font-medium rounded-xl transition-colors ${
                    isActive(link.path) ? ACTIVE_NAV : "text-gray-800 hover:bg-[#FFF6F9]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex gap-2 pt-3 mt-2 border-t border-[#500000]/15">
              {isLoggedIn ? (
                <>
                  <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex-1 py-3 text-center text-sm font-semibold rounded-full text-white" style={{ backgroundColor: BRAND }}>
                    {isAdmin ? "Admin Panel" : "My Dashboard"}
                  </Link>
                  <button onClick={() => { logout(); navigate("/"); }} className="flex-1 py-3 text-center text-sm font-semibold rounded-full border border-red-200 text-red-500">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="glass-login flex-1 py-3 text-center text-sm font-semibold rounded-full">Log in</Link>
                  <Link to="/register" className={`flex-1 py-3 text-center text-sm font-semibold rounded-full ${REGISTER} transition-colors`}>Register Free</Link>
                </>
              )}
            </div>

            <div className="mt-3 border-t border-[#500000]/15 pt-2">
              <LanguageSwitcher variant="menu" />
            </div>

            <nav className="mt-3 border-t border-[#500000]/15 pt-2" aria-label="Resources">
              <button
                type="button"
                onClick={() => setMobileResourcesOpen(open => !open)}
                aria-expanded={mobileResourcesOpen}
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-4 text-[15px] font-medium hover:bg-[#FFF6F9] ${resourcesActive ? "text-[#500000]" : "text-gray-800"}`}
              >
                Resources
                <ChevronDown size={16} className={mobileResourcesOpen ? "rotate-180" : ""} />
              </button>
              {mobileResourcesOpen && (
                <div className="grid grid-cols-2 gap-1">
                  {resourceLinks.map(link => (
                    <Link
                      key={link.path}
                      to={link.path}
                      aria-current={isActive(link.path) ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-xl px-4 py-2 text-sm ${isActive(link.path) ? "bg-[#F2E4EB] font-medium text-[#500000]" : "text-gray-700 hover:bg-[#FFF6F9]"}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </nav>

            <a
              href="https://wa.me/8801915342776"
              target="_blank"
              rel="noopener noreferrer"
              className="md:hidden mt-3 flex items-center justify-center gap-2 py-3 text-sm font-medium rounded-full bg-green-50 text-green-700"
            >
              <MessageCircle size={15} /> Chat on WhatsApp
            </a>
          </div>
        )}
      </header>

      {/* Click outside to close user menu */}
      {userMenuOpen && <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />}
    </>
  );
}
