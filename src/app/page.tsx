import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getProfile, listSessions, getSession } from "@/lib/store";
import { Column, NavBar, TabBar, Title, cardClass, goldButton } from "./_dealready/chrome";

// Home: onboarding until there's a profile, then the sessions list.
export default function Home() {
  return (
    <>
      <NavBar />
      <Suspense fallback={<Column tabs>{null}</Column>}>
        <HomeContent />
      </Suspense>
      <TabBar active="study" />
    </>
  );
}

/** Where a session picks back up: results when done, else its current step. */
async function sessionHref(id: string): Promise<string> {
  const s = await getSession(id);
  if (!s) return "/";
  if (s.status === "completed" || s.results.status === "ready") return `/sessions/${id}/results`;
  if (s.practice.status !== "none") return `/sessions/${id}/practice`;
  return `/sessions/${id}/material`;
}

async function HomeContent() {
  const profile = await getProfile();
  if (!profile) redirect("/onboard");

  const sessions = await listSessions();
  const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const level = profile.level.charAt(0).toUpperCase() + profile.level.slice(1);

  return (
    <Column tabs>
      <Title
        sub={
          <>
            {profile.topic} · {level}{" "}
            <Link href="/onboard" className="font-semibold text-gold hover:underline">
              Change
            </Link>
          </>
        }
      >
        Welcome back, {profile.learnerName.split(/\s+/)[0]}
      </Title>
      <Link href="/sessions/new" className={goldButton}>
        Start a new session
      </Link>
      <section className={cardClass}>
        <h2 className="mb-3 font-display text-lg font-bold text-ink">Your study sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-ink-muted">No sessions yet. Upload a chapter or practice test and DealReady builds a deal for you to close.</p>
        ) : (
          <ul className="divide-y divide-line">
            {await Promise.all(
              sessions.map(async (s) => (
                <li key={s.id}>
                  <Link href={await sessionHref(s.id)} className="flex items-center justify-between gap-4 py-3 hover:text-gold">
                    <span>
                      <span className="font-medium text-ink">{s.title || "Untitled session"}</span>
                      <span className="block text-sm text-ink-muted">Started {date(s.started_at)}</span>
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.status === "completed" ? "bg-success-soft text-success" : "bg-gold-soft text-gold"}`}>
                      {s.status === "completed" ? "Closed" : "In progress"}
                    </span>
                  </Link>
                </li>
              )),
            )}
          </ul>
        )}
      </section>
    </Column>
  );
}
