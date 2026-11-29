import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Bell, ChevronRight, Ellipsis, ExternalLink, LogOut, Search, Shield, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";

type DashboardItem = { id: string; label: string; icon: ReactNode };
type PrimaryItem = { id: string; label: string };
type Props = {
  role: "student" | "admin";
  items: DashboardItem[];
  primary: PrimaryItem[];
  activeTab: string;
  unread?: number;
  onSignOut: () => void;
};

export function MobileDashboardNav({ role, items, primary, activeTab, unread = 0, onSignOut }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  const isAdmin = role === "admin";
  const base = isAdmin ? "/admin" : "/dashboard";
  const secondary = items.filter(item => !primary.some(tab => tab.id === item.id));
  const title = items.find(item => item.id === activeTab)?.label ?? "Dashboard";
  const moreActive = secondary.some(item => item.id === activeTab);
  const sitePath = isAdmin ? "/" : "/scholarships";
  const siteLabel = isAdmin ? "View website" : "Find scholarships";
  const SiteIcon = isAdmin ? ExternalLink : Search;

  useEffect(() => {
    dialog.current?.close();
  }, [location.pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const tabPath = (id: string) => id === "overview" ? base : `${base}/${id}`;
  const tabClass = (selected: boolean) =>
    `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 text-[11px] font-semibold leading-none ${selected ? "text-[#500000]" : "text-gray-600"}`;
  const iconClass = (selected: boolean) =>
    `grid h-8 w-11 place-items-center rounded-full [&_svg]:size-5 ${selected ? "bg-[#F2E4EB] text-[#500000]" : ""}`;
  const headerAction = "grid size-11 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10 text-white";

  return (
    <>
      <header className="mobile-dashboard-header lg:hidden">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F5DDE5]">{isAdmin ? "RizQara Admin" : "RizQara Student"}</p>
          <h1 className="truncate text-xl font-bold leading-tight">{title}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          {!isAdmin && (
            <Link to={tabPath("notifications")} className={`relative ${headerAction}`} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
              <Bell size={19} />
              {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-[#FFD1DE]" />}
            </Link>
          )}
          <Link to={sitePath} aria-label={siteLabel} className={headerAction}><SiteIcon size={18} /></Link>
        </div>
      </header>

      <nav aria-label="Dashboard navigation" className="mobile-dashboard-tabbar lg:hidden">
        {primary.map(tab => {
          const selected = activeTab === tab.id;
          return (
            <Link key={tab.id} to={tabPath(tab.id)} aria-current={selected ? "page" : undefined} className={tabClass(selected)}>
              <span aria-hidden="true" className={iconClass(selected)}>{items.find(item => item.id === tab.id)?.icon}</span>
              {tab.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" className={tabClass(moreActive)}>
          <span aria-hidden="true" className={iconClass(moreActive)}><Ellipsis size={20} /></span>
          More
        </button>
      </nav>

      <dialog ref={dialog} className="mobile-dashboard-sheet" aria-labelledby={`${role}-dashboard-menu`} onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="mobile-dashboard-sheet-content">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#EADBE0] bg-[#FCF9FA] px-5 py-3">
            <h2 id={`${role}-dashboard-menu`} className="flex items-center gap-2 text-lg font-bold text-[#500000]">
              {isAdmin && <Shield size={19} />} {isAdmin ? "Admin tools" : "Student tools"}
            </h2>
            <button type="button" aria-label="Close menu" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-full bg-[#F2E4EB] text-[#500000]"><X size={19} /></button>
          </div>
          <div className="grid gap-1 p-3">
            {secondary.map(item => (
              <NavLink key={item.id} to={tabPath(item.id)} end onClick={() => dialog.current?.close()} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${activeTab === item.id ? "bg-[#F2E4EB] text-[#500000]" : "text-gray-800"}`}>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#FFF6F9] text-[#500000]">{item.icon}</span>
                {item.label}
                {item.id === "notifications" && unread > 0 && <span className="rounded-full bg-[#500000] px-2 py-0.5 text-xs text-white">{unread} unread</span>}
                <ChevronRight size={16} className="ml-auto shrink-0 text-gray-500" />
              </NavLink>
            ))}
            <button type="button" onClick={() => { dialog.current?.close(); onSignOut(); }} className="mt-1 flex min-h-12 items-center gap-3 rounded-xl border-t border-[#EADBE0] px-3 text-sm font-semibold text-red-700">
              <span className="grid size-8 place-items-center"><LogOut size={17} /></span> Sign out
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
