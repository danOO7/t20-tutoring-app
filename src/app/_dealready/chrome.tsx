// DealReady's frame and small parts, from team T20's prototype: a phone-width
// column on a soft blue-grey page, navy top bar, gold accents, bottom tabs.
import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME } from "@/theme/brand";

export const goldButton =
  "inline-flex h-14 w-full items-center justify-center rounded-control bg-gold px-6 font-display text-lg font-bold text-white shadow-card transition hover:brightness-105 disabled:opacity-60";
export const navyButton =
  "inline-flex h-14 w-full items-center justify-center rounded-control bg-brand px-6 font-display text-lg font-bold text-white shadow-card transition hover:brightness-110 disabled:opacity-60";
export const outlineButton =
  "inline-flex h-12 items-center justify-center rounded-control border-2 border-brand bg-surface px-5 font-display font-bold text-ink transition hover:bg-accent-soft";
export const cardClass = "rounded-card bg-surface p-5 shadow-card";

export function CapIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z" />
    </svg>
  );
}

/** Screen 1's header: the cap logo and a "Step 1 of 3" bar. */
export function LogoHeader({ step, of }: { step: number; of: number }) {
  return (
    <div className="grid gap-3">
      <Link href="/" className="flex items-center gap-2 font-display font-bold text-gold">
        <CapIcon />
        {APP_NAME}
      </Link>
      <div className="mt-3 flex gap-1.5" aria-hidden>
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-gold" : "bg-line-strong"}`} />
        ))}
      </div>
      <p className="text-sm text-ink-muted">
        Step {step} of {of}
      </p>
    </div>
  );
}

/** Navy bar with the menu icon, the gold name and the progress icon (screens 2–4). */
export function NavBar() {
  return (
    <header className="app-bar sticky top-0 z-20 bg-brand">
      <div className="mx-auto flex h-14 max-w-[480px] items-center justify-between px-4 text-white">
        <Link href="/" aria-label="Home" className="p-1">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
            <path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" />
          </svg>
        </Link>
        <Link href="/" className="app-name font-display text-lg font-bold">
          {APP_NAME}
        </Link>
        <Link href="/" aria-label="Your sessions" className="p-1">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
            <path d="M4 20V10h3v10H4zm6.5 0V4h3v16h-3zM17 20v-7h3v7h-3zM2 21h20v1H2z" />
          </svg>
        </Link>
      </div>
    </header>
  );
}

type Tab = "profile" | "study" | "practice" | "results";

const tabIcons: Record<Tab, ReactNode> = {
  profile: <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-9 2.2-9 5v3h18v-3c0-2.8-4.6-5-9-5z" />,
  study: <path d="M6 2h12a2 2 0 0 1 2 2v18l-8-4-8 4V4a2 2 0 0 1 2-2zm2 4v2h8V6H8zm0 4v2h8v-2H8z" />,
  practice: <path d="M7 7h10a5 5 0 0 1 0 10c-1.6 0-2.6-1-3.4-2h-3.2c-.8 1-1.8 2-3.4 2A5 5 0 0 1 7 7zm-.5 3v1.5H5V13h1.5v1.5H8V13h1.5v-1.5H8V10H6.5zm9.5.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm2 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />,
  results: <path d="M4 20V10h3v10H4zm6.5 0V4h3v16h-3zM17 20v-7h3v7h-3z" />,
};

/** Bottom tabs: Profile · Study · Practice · Results. */
export function TabBar({ active, practiceHref, resultsHref }: { active: Tab; practiceHref?: string; resultsHref?: string }) {
  const tabs: { id: Tab; label: string; href?: string }[] = [
    { id: "profile", label: "Profile", href: "/onboard" },
    { id: "study", label: "Study", href: "/sessions/new" },
    { id: "practice", label: "Practice", href: practiceHref },
    { id: "results", label: "Results", href: resultsHref },
  ];
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface">
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {tabs.map((t) => {
          const body = (
            <>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
                {tabIcons[t.id]}
              </svg>
              <span className="text-xs">{t.label}</span>
            </>
          );
          const cls = `flex flex-col items-center gap-0.5 py-2 ${t.id === active ? "font-semibold text-gold" : "text-ink-muted"}`;
          return (
            <li key={t.id}>
              {t.href ? (
                <Link href={t.href} className={cls} aria-current={t.id === active ? "page" : undefined}>
                  {body}
                </Link>
              ) : (
                <span className={`${cls} opacity-50`}>{body}</span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The phone-width column every screen sits in. */
export function Column({ children, tabs = false }: { children: ReactNode; tabs?: boolean }) {
  return <main className={`mx-auto grid w-full min-w-0 max-w-[480px] gap-5 px-5 pt-6 ${tabs ? "pb-28" : "pb-10"}`}>{children}</main>;
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="grid gap-2">
      <h1 className="font-display text-[26px] font-bold leading-tight text-ink">{children}</h1>
      {sub && <p className="text-ink-muted">{sub}</p>}
    </div>
  );
}
