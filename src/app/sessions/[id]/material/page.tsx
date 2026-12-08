import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Notice } from "@/components/ui";
import { getSession, pageUrl } from "@/lib/store";
import { Column, NavBar, TabBar, Title, cardClass, goldButton } from "../../../_dealready/chrome";
import { ReadingMaterial } from "./ReadingMaterial";

export const metadata: Metadata = { title: "What I'm studying" };

// Screen 2 of 4, continued: the app reads the material, then shows its summary
// and the key ideas it will build practice from.
export default function MaterialPage({ params }: PageProps<"/sessions/[id]/material">) {
  return (
    <>
      <NavBar />
      <Suspense fallback={<Column tabs>{<p className="text-ink-muted">Loading…</p>}</Column>}>
        {params.then(({ id }) => (
          <Material id={id} />
        ))}
      </Suspense>
    </>
  );
}

async function Material({ id }: { id: string }) {
  const session = await getSession(id);
  if (!session) notFound();
  const { material } = session;
  const ready = material.status === "ready";
  const pages = Array.from({ length: material.page_count }, (_, i) => i + 1);

  return (
    <>
      <Column tabs>
        <Title sub={ready ? "Here's what DealReady found. Your practice deal is built from these key ideas." : "DealReady is reading what you added."}>
          {material.title || "Your study material"}
        </Title>
        {!ready ? (
          <ReadingMaterial sessionId={id} status={material.status} error={material.error} />
        ) : (
          <>
            {material.summary && (
              <section className={`${cardClass} border-l-4 border-gold`}>
                <h2 className="mb-1 font-display font-bold text-ink">In short</h2>
                <p className="text-sm leading-relaxed text-ink-muted">{material.summary}</p>
              </section>
            )}
            <section className={cardClass}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-ink">Key ideas ({material.key_ideas.length})</h2>
                <span className="text-xs text-ink-muted">Practice comes from these</span>
              </div>
              <ol className="grid gap-3">
                {material.key_ideas.map((k, i) => (
                  <li key={k.id} className="flex gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-white">{i + 1}</span>
                    <span className="text-sm">
                      <span className="font-bold text-ink">{k.title}.</span> <span className="text-ink-muted">{k.explanation}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {pages.length > 0 && (
          <section className={cardClass}>
            <h2 className="mb-3 font-display font-bold text-ink">Your pages</h2>
            <ul className="grid grid-cols-3 gap-3">
              {pages.map((n) => (
                <li key={n} className="overflow-hidden rounded-control border border-line bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pageUrl(id, n)} alt={`Page ${n}`} className="aspect-square w-full object-contain" />
                  <p className="px-2 py-1 text-xs text-ink-muted">Page {n}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {ready ? (
          <Link href={`/sessions/${id}/practice`} className={goldButton} data-step="start-practice">
            Start Practice →
          </Link>
        ) : (
          material.status === "ready" || <Notice>Your pages stay on this computer; only the reading step sends them to the AI.</Notice>
        )}
      </Column>
      <TabBar active="study" practiceHref={ready ? `/sessions/${id}/practice` : undefined} />
    </>
  );
}
