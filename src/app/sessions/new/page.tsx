import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Suspense } from "react";
import { getProfile } from "@/lib/store";
import { mission } from "@mission";
import { Column, NavBar, TabBar, Title, cardClass } from "../../_dealready/chrome";
import { MaterialForm } from "./MaterialForm";
import { useSample } from "./actions";

export const metadata: Metadata = { title: "What I'm studying" };

// Screen 2 of 4: the material to practice from — pasted text and/or photos or
// a PDF, or the bundled sample material.
export default function NewSessionPage() {
  return (
    <>
      <NavBar />
      <Column tabs>
        <Title sub="Add the chapter or questions you want to practice.">{mission.material.prompt}</Title>
        <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
          <MaterialGate />
        </Suspense>
      </Column>
      <TabBar active="study" />
    </>
  );
}

async function sampleTeaser(): Promise<string> {
  const text = await readFile(path.join(process.cwd(), "fixtures", "sample-material.md"), "utf8");
  const lines = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const teaser = `${lines[0]}: ${lines[1] ?? ""}`.replace(/\s*\(Chapter 475[^)]*\)\s*$/, "");
  return teaser.length > 380 ? `${teaser.slice(0, 380).trimEnd()}…` : `${teaser}…`;
}

async function MaterialGate() {
  const profile = await getProfile();
  if (!profile) redirect("/onboard");
  return (
    <MaterialForm kinds={mission.material.kinds}>
      <section className={`${cardClass} border-l-4 border-gold`}>
        <h2 className="mb-2 flex items-center gap-2 font-display font-bold text-ink">
          <span aria-hidden>📋</span> Sample material
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted">{await sampleTeaser()}</p>
        <form action={useSample} className="mt-3 flex justify-end">
          <button type="submit" data-step="use-sample" className="rounded-full border border-line-strong bg-accent-soft px-5 py-2 text-sm font-bold text-ink hover:border-gold">
            Use this sample
          </button>
        </form>
      </section>
    </MaterialForm>
  );
}
