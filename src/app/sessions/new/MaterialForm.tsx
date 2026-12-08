"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Notice } from "@/components/ui";
import { mission } from "@mission";
import { MAX_FILES, MAX_PAGES, PrepError, preparePages } from "@/lib/upload/prepare";
import { cardClass, goldButton } from "../../_dealready/chrome";
import { saveMaterial, startSession } from "./actions";

const ACCEPTS: Record<string, string> = {
  photo: "image/jpeg,image/png,image/webp,image/heic,image/heif",
  pdf: "application/pdf",
};

type Status = { kind: "idle" } | { kind: "working"; message: string } | { kind: "error"; message: string };

/**
 * Upload or paste, then "Start Practice →": the pages are shrunk and uploaded,
 * the session is saved, and the material screen reads them and lists the key
 * ideas practice will come from. `children` (the sample card) sits between the
 * form and the button, as in the prototype.
 */
export function MaterialForm({ kinds, children }: { kinds: string[]; children?: ReactNode }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";
  const allowText = kinds.includes("text");
  const fileKinds = kinds.filter((k) => k !== "text");
  const accept = fileKinds.flatMap((k) => (ACCEPTS[k] ?? "").split(",")).filter(Boolean).join(",");

  useEffect(() => () => previews.forEach((u) => u && URL.revokeObjectURL(u)), [previews]);

  function choose(list: File[]) {
    setFiles(list);
    setPreviews(list.map((f) => (f.type.startsWith("image/") ? URL.createObjectURL(f) : "")));
    setStatus({ kind: "idle" });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("text") ?? "").trim();
    if (!text && !files.length) {
      return setStatus({ kind: "error", message: "Upload a page, paste your notes, or use the sample first." });
    }

    let sessionId: string | undefined;
    try {
      setStatus({ kind: "working", message: "Starting the session…" });
      const started = await startSession();
      if ("error" in started) throw new PrepError(started.error);
      sessionId = started.sessionId;

      let pageCount = 0;
      if (files.length) {
        const pages = await preparePages(files, (done, total) =>
          setStatus({ kind: "working", message: `Preparing your pages (${Math.min(done + 1, total)} of ${total})…` }),
        );
        for (const [i, page] of pages.entries()) {
          setStatus({ kind: "working", message: `Uploading page ${i + 1} of ${pages.length}…` });
          const res = await fetch(`/api/sessions/${sessionId}/pages/${i + 1}`, {
            method: "POST",
            headers: { "Content-Type": "image/jpeg" },
            body: page.blob,
          });
          if (!res.ok) throw new PrepError(`Page ${i + 1} (${page.label}) didn't upload. Check your connection and try again.`);
        }
        pageCount = pages.length;
      }

      setStatus({ kind: "working", message: "Saving — next, DealReady reads it and picks out the key ideas…" });
      const saved = await saveMaterial({ sessionId, text, pageCount });
      if ("error" in saved) throw new PrepError(saved.error);
    } catch (e) {
      const message = e instanceof PrepError ? e.message : "Something went wrong. Please try again.";
      setStatus({ kind: "error", message });
      return;
    }
    router.push(`/sessions/${sessionId}/material`);
  }

  return (
    <>
      <form id="material-form" onSubmit={onSubmit} className="grid gap-5">
        {fileKinds.length > 0 && (
          <div className={cardClass}>
            <label className="grid cursor-pointer place-items-center gap-2 rounded-control border-2 border-dashed border-gold bg-surface px-4 py-8 text-center hover:bg-gold-soft has-focus-visible:ring-2 has-focus-visible:ring-focus">
              <svg viewBox="0 0 24 24" className="h-9 w-9 text-gold" fill="currentColor" aria-hidden>
                <path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
              </svg>
              <span className="font-display font-bold text-ink">Tap to upload or take a photo</span>
              <span className="text-sm text-ink-muted">Chapter notes, practice tests, or worksheets</span>
              <input
                type="file"
                multiple
                accept={accept}
                disabled={working}
                className="sr-only"
                onChange={(e) => choose(Array.from(e.target.files ?? []).slice(0, MAX_FILES))}
              />
            </label>
            {files.length > 0 ? (
              <div className="mt-4 grid gap-2">
                <ul className="grid grid-cols-3 gap-2">
                  {files.map((f, i) => (
                    <li key={f.name + f.size} className="overflow-hidden rounded-control border border-line bg-surface-muted">
                      {previews[i] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={previews[i]} alt={f.name} className="aspect-square w-full object-cover" />
                      ) : (
                        <div className="grid aspect-square place-items-center text-xs font-bold text-ink-muted">PDF</div>
                      )}
                      <p className="truncate px-2 py-1 text-xs text-ink-muted">{f.name}</p>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-ink-muted">
                  Ready. Tap <b>Start Practice →</b>: DealReady uploads {files.length === 1 ? "this page" : "these pages"}, reads
                  {files.length === 1 ? " it" : " them"}, shows you the key ideas it found, then builds your deal from them.
                </p>
              </div>
            ) : (
              <p className="mt-3 text-center text-xs text-ink-muted">
                Up to {MAX_FILES} files, {MAX_PAGES} pages. Cover any personal details before you take a photo.
              </p>
            )}
          </div>
        )}

        {allowText && (
          <>
            <div className="flex items-center gap-3 text-sm text-ink-muted" aria-hidden>
              <span className="h-px flex-1 bg-line-strong" />
              or
              <span className="h-px flex-1 bg-line-strong" />
            </div>
            <div className={`${cardClass} grid gap-2`}>
              <label htmlFor="text" className="field-label">
                Paste your study notes
              </label>
              <textarea
                id="text"
                name="text"
                rows={4}
                disabled={working}
                placeholder={mission.material.examples}
                className="rounded-control border border-line-strong bg-surface px-3 py-2 text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none"
              />
            </div>
          </>
        )}

        {status.kind === "error" && <Notice tone="danger">{status.message}</Notice>}
        {status.kind === "working" && <Notice>{status.message}</Notice>}
      </form>

      {children}

      <button type="submit" form="material-form" disabled={working} className={goldButton}>
        {working ? "Working…" : "Start Practice →"}
      </button>
    </>
  );
}
