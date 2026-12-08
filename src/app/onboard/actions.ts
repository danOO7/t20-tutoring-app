"use server";

import { redirect } from "next/navigation";
import { saveProfile } from "@/lib/store";
import { FOCUS_TOPICS, LANGUAGES, joinPersona } from "../_dealready/profile";

/** Saves who the app is for (data/profile.json), then home. */
export async function saveOnboarding(form: FormData): Promise<void> {
  const clean = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const learnerName = clean("name", 40);
  if (!learnerName) return;
  const focus = FOCUS_TOPICS.find((t) => t === clean("focus", 40)) ?? null;
  const language = LANGUAGES.find((l) => l.value === clean("language", 20))?.value ?? "English";
  await saveProfile({
    learnerName,
    persona: joinPersona(clean("persona", 120), focus, language),
    goal: clean("goal", 200),
    topic: clean("topic", 120),
    level: clean("level", 20),
    createdAt: new Date().toISOString(),
  });
  redirect("/");
}
