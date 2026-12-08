import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { Column, NavBar, TabBar, cardClass, navyButton } from "../../../_dealready/chrome";
import { mission } from "@mission";
import { getProfile, getSession } from "@/lib/store";
import { GameMount } from "@/features/game/core/GameMount";
import { gameProblem, toGameQuestions } from "@/features/game/core/questions";
import { features } from "@/features";
import { FlashcardInput } from "./FlashcardInput";
import { StartingPractice } from "./StartingPractice";
import { submitAnswers } from "./actions";

export const metadata: Metadata = { title: "Practice" };

// Screen 3 of 4: the AI-written practice set. The learner answers right here.
export default function PracticePage({ params }: PageProps<"/sessions/[id]/practice">) {
  return (
    <Suspense
      fallback={
        <Column>
          <p className="text-ink-muted">Loading…</p>
        </Column>
      }
    >
      {params.then(({ id }) => <Practice id={id} />)}
    </Suspense>
  );
}

async function Practice({ id }: { id: string }) {
  const session = await getSession(id);
  if (!session) notFound();
  if (session.material.status !== "ready") redirect(`/sessions/${id}/material`);
  const { practice } = session;
  const ready = practice.status === "ready";
  const flagged = practice.questions.filter((q) => q.check_status === "flagged");
  const practiceFeatures = features.filter((f) => f.Practice);
  const game = mission.practice.mode === "game";
  const learnerName = game ? ((await getProfile())?.learnerName || mission.learner.name).trim().split(/\s+/)[0] : "";
  const submit = (
    <button type="submit" className={navyButton} data-step="submit-answers">
      Submit answers
    </button>
  );

  return (
    <>
    <NavBar />
    <Column tabs>
      {!ready ? (
        <StartingPractice sessionId={id} status={practice.status} error={practice.error} count={mission.practice.count} />
      ) : game ? (
        <form action={submitAnswers.bind(null, id)} className="grid gap-6">
          <GameMount sessionId={id} questions={toGameQuestions(practice.questions)} learnerName={learnerName} problem={gameProblem(practice.questions)}>
            {submit}
          </GameMount>
          <HowToPlay />
          <Link href={`/sessions/${id}/material`} className="justify-self-center font-bold text-gold hover:underline">
            ← Back to Study Plan
          </Link>
        </form>
      ) : (
        <form action={submitAnswers.bind(null, id)} className="grid gap-6">
          <div className="grid gap-4">
            {practice.questions.map((q) => {
              const name = `q_${q.id}`;
              return (
                <fieldset key={q.id} data-question-type={q.type} className="card rounded-card border border-line bg-surface p-5 sm:p-6">
                  <legend className="sr-only">Question {q.position}</legend>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="font-display font-semibold text-ink">Question {q.position}</span>
                    {q.check_status === "flagged" && <Badge tone="warning">Needs a look</Badge>}
                  </div>
                  <p className="text-ink">{q.prompt}</p>

                  {q.type === "multiple_choice" && q.choices && (
                    <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                      {Object.entries(q.choices).map(([letter, text]) => (
                        <label key={letter} className="flex items-center gap-2 rounded-control border border-line px-3 py-1.5 text-ink has-checked:border-accent has-checked:bg-accent-soft">
                          <input type="radio" name={name} value={letter} className="accent-accent" />
                          <span>
                            <span className="font-semibold">{letter}.</span> {text}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "fill_in" && (
                    <input
                      name={name}
                      autoComplete="off"
                      placeholder="Your answer"
                      className="mt-3 h-11 max-w-xs rounded-control border border-line bg-surface px-3 text-ink placeholder:text-ink-muted focus:border-accent"
                    />
                  )}
                  {(q.type === "short_answer" || q.type === "scenario") && (
                    <textarea
                      name={name}
                      rows={3}
                      placeholder="Your answer"
                      className="mt-3 w-full rounded-control border border-line bg-surface px-3 py-2 text-ink placeholder:text-ink-muted focus:border-accent"
                    />
                  )}
                  {q.type === "flashcard" && <FlashcardInput name={name} answer={q.answer} />}

                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {q.hint && (
                      <details className="text-sm">
                        <summary className="cursor-pointer font-medium text-accent">Show hint</summary>
                        <p className="mt-1 text-ink-muted">{q.hint}</p>
                      </details>
                    )}
                    {practiceFeatures.map((f) => (f.Practice ? <f.Practice key={f.id} question={q} /> : null))}
                  </div>
                </fieldset>
              );
            })}
          </div>

          {flagged.length > 0 && (
            <p className="text-sm text-ink-muted">
              {flagged.length} question{flagged.length === 1 ? "" : "s"} marked &quot;Needs a look&quot; — the app
              couldn&apos;t check {flagged.length === 1 ? "it" : "them"}, so an adult may want to glance at{" "}
              {flagged.length === 1 ? "it" : "them"} later.
            </p>
          )}

          <div>{submit}</div>
        </form>
      )}
    </Column>
    <TabBar active="practice" practiceHref={`/sessions/${id}/practice`} />
    </>
  );
}

/** The prototype's "How to Play" card under the game. */
function HowToPlay() {
  return (
    <details open className={`${cardClass} group`}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-display font-bold text-ink">
        <span>
          <span aria-hidden>📖</span> How to Play
        </span>
        <span aria-hidden className="text-ink-muted transition group-open:rotate-180">⌄</span>
      </summary>
      <ul className="mt-3 grid gap-2 text-sm text-ink">
        <li>✅ Right answer → deal advances (Listing → Offer → Inspection → Closing). Land a SOLD sign!</li>
        <li>❌ Wrong answer → a crack appears on the house. Three cracks and the buyer walks.</li>
        <li>🎯 Score 75+ to pass and earn your license readiness badge.</li>
      </ul>
    </details>
  );
}
