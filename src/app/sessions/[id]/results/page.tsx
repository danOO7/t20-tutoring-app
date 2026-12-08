import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getProfile, getSession, listSessions, type ResultKind, type Session } from "@/lib/store";
import { features } from "@/features";
import { Column, NavBar, TabBar, Title, cardClass, goldButton, outlineButton } from "../../../_dealready/chrome";
import { splitPersona } from "../../../_dealready/profile";
import { EvaluatingAnswers } from "./EvaluatingAnswers";
import { tryNewSet } from "./actions";

export const metadata: Metadata = { title: "How did I do" };

const PASS = 75;

const badge: Record<ResultKind, { label: string; cls: string }> = {
  right: { label: "Closed", cls: "bg-success-soft text-success" },
  almost: { label: "Almost", cls: "bg-gold-soft text-gold" },
  not_yet: { label: "Deal at risk", cls: "bg-danger-soft text-danger" },
  skipped: { label: "Skipped", cls: "bg-accent-soft text-ink-muted" },
  needs_look: { label: "Needs a look", cls: "bg-gold-soft text-gold" },
};

// Screen 4 of 4: how each answer went, readiness against the 75% passing
// line, the closings streak, the rule behind each question and one weak area.
export default function ResultsPage({ params }: PageProps<"/sessions/[id]/results">) {
  return (
    <>
      <NavBar />
      <Suspense fallback={<Column tabs>{<p className="text-ink-muted">Loading…</p>}</Column>}>
        {params.then(({ id }) => (
          <Results id={id} />
        ))}
      </Suspense>
    </>
  );
}

/** The learner's answer, readable: "B. Transaction broker". */
function learnerAnswer(q: Session["practice"]["questions"][number], raw: string | undefined): string {
  const answer = raw?.trim() ?? "";
  if (!answer) return "(no answer)";
  if (q.type === "multiple_choice" && q.choices?.[answer]) return `${answer}. ${q.choices[answer]}`;
  return answer;
}

/** Completed sessions in the last 7 days: each one is a deal closed. */
async function closingsThisWeek(): Promise<number> {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return (await listSessions()).filter((s) => s.status === "completed" && Date.parse(s.updated_at) >= weekAgo).length;
}

async function Results({ id }: { id: string }) {
  const session = await getSession(id);
  if (!session) notFound();
  if (session.practice.status !== "ready") redirect(`/sessions/${id}/practice`);
  const { results } = session;
  const ready = results.status === "ready";
  const questions = [...session.practice.questions].sort((a, b) => a.position - b.position);
  const byId = new Map(results.items.map((i) => [i.question_id, i]));
  const resultsFeatures = features.filter((f) => f.Results);

  const right = questions.filter((q) => byId.get(q.id)?.result === "right").length;
  const pct = questions.length ? Math.round((right / questions.length) * 100) : 0;
  const passing = pct >= PASS;
  const missed = questions.filter((q) => byId.get(q.id) && byId.get(q.id)?.result !== "right");
  const ideaTitle = (kid: string | null) => session.material.key_ideas.find((k) => k.id === kid)?.title;
  const focus = splitPersona((await getProfile())?.persona ?? "").focus;
  const weak = ideaTitle(missed[0]?.key_idea_id ?? null) ?? focus ?? results.next_steps[0] ?? "Brokerage Activities";
  const closings = ready ? await closingsThisWeek() : 0;

  return (
    <>
      <Column tabs>
        <Title sub={session.material.title || "Your practice deal"}>How did I do</Title>
        {!ready ? (
          <EvaluatingAnswers sessionId={id} status={results.status} error={results.error} />
        ) : (
          <>
            <section className="grid gap-4 rounded-card bg-brand p-5 text-white shadow-card" data-step="results-summary">
              <p className="text-xs font-bold tracking-[0.14em] text-gold">LICENSE READINESS</p>
              <div className="flex items-end justify-between gap-3">
                <p className="font-display text-5xl font-bold">{pct}%</p>
                <p className="text-right text-sm text-white/80">
                  {right} of {questions.length} right
                  <br />
                  on the first try
                </p>
              </div>
              <div className="relative pt-5" aria-label={`Readiness ${pct}%, passing line ${PASS}%`}>
                <span className="absolute top-0 -translate-x-1/2 text-[11px] font-bold text-gold" style={{ left: `${PASS}%` }}>
                  {PASS}% to pass
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-white/20">
                  <div className={`h-full rounded-full ${passing ? "bg-success" : "bg-gold"}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="absolute bottom-[-4px] h-5 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${PASS}%` }} aria-hidden />
              </div>
              <p className="font-bold">{passing ? "Above the passing line. Keep closing deals." : "Below the passing line. Drill the weak area and run it again."}</p>
              {results.summary && <p className="text-sm text-white/80">{results.summary}</p>}
            </section>

            <div className="grid grid-cols-2 gap-3">
              <section className={`${cardClass} grid gap-1`}>
                <p className="text-xs font-bold text-ink-muted">CLOSINGS THIS WEEK</p>
                <p className="font-display text-3xl font-bold text-ink">
                  <span aria-hidden>🏠</span> {closings}
                </p>
                <p className="text-xs text-ink-muted">{closings > 1 ? "Streak going. Close one more tomorrow." : "Close another this week to start a streak."}</p>
              </section>
              <section className={`${cardClass} grid gap-1 border-l-4 border-danger`}>
                <p className="text-xs font-bold text-ink-muted">DRILL NEXT</p>
                <p className="font-display font-bold text-ink">{weak}</p>
                <p className="text-xs text-ink-muted">Your one weak area for tonight.</p>
              </section>
            </div>

            {resultsFeatures.map((f) => (f.Results ? <f.Results key={f.id} session={session} /> : null))}

            <div className="grid gap-4">
              {questions.map((q) => {
                const item = byId.get(q.id);
                const b = item ? badge[item.result] : null;
                return (
                  <section key={q.id} className={`${cardClass} grid gap-3`}>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display font-bold text-ink">Question {q.position}</h2>
                      {b && <span className={`rounded-full px-3 py-1 text-xs font-bold ${b.cls}`}>{b.label}</span>}
                    </div>
                    <p className="text-ink">{q.prompt}</p>
                    <dl className="grid gap-1 text-sm">
                      <div>
                        <dt className="inline text-ink-muted">You picked: </dt>
                        <dd className="inline font-medium text-ink">{learnerAnswer(q, item?.learner_answer)}</dd>
                      </div>
                      <div>
                        <dt className="inline text-ink-muted">Correct: </dt>
                        <dd className="inline font-medium text-success">{q.choices ? `${q.answer}. ${q.choices[q.answer]}` : q.answer}</dd>
                      </div>
                      {item?.feedback && (
                        <div>
                          <dt className="inline text-ink-muted">Coach: </dt>
                          <dd className="inline text-ink">{item.feedback}</dd>
                        </div>
                      )}
                    </dl>
                    <div className="rounded-control border-l-4 border-brand bg-accent-soft p-3 text-sm">
                      <p className="mb-1 font-bold text-ink">
                        <span aria-hidden>📚</span> Rule behind this
                      </p>
                      <p className="text-ink-muted">{q.explanation}</p>
                      {q.hint && (
                        <details className="mt-2">
                          <summary className="cursor-pointer font-bold text-gold">Rule hint</summary>
                          <p className="mt-1 text-ink-muted">{q.hint}</p>
                        </details>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>

            {results.next_steps.length > 0 && (
              <section className={`${cardClass} border-l-4 border-gold`}>
                <h2 className="mb-2 font-display font-bold text-ink">Practice next</h2>
                <ul className="list-inside list-disc text-sm text-ink-muted">
                  {results.next_steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </section>
            )}

            <form action={tryNewSet.bind(null, id)}>
              <button type="submit" className={goldButton}>
                Close another deal →
              </button>
            </form>
            <Link href="/sessions/new" className={`${outlineButton} w-full`}>
              Start a new session
            </Link>
          </>
        )}
      </Column>
      <TabBar active="results" practiceHref={`/sessions/${id}/practice`} resultsHref={`/sessions/${id}/results`} />
    </>
  );
}
