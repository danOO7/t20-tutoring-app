import type { Metadata } from "next";
import { Suspense } from "react";
import { mission } from "@mission";
import { getProfile } from "@/lib/store";
import { Column, LogoHeader, Title, cardClass, navyButton } from "../_dealready/chrome";
import { FOCUS_TOPICS, LANGUAGES, splitPersona } from "../_dealready/profile";
import { saveOnboarding } from "./actions";

export const metadata: Metadata = { title: "Get to know me" };

const input =
  "w-full rounded-control border border-line-strong bg-surface-muted px-4 py-3 text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none";
const pill =
  "flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-line-strong px-3 py-2 text-center text-sm font-bold text-ink-muted transition has-checked:border-gold has-checked:bg-gold has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-focus";

// Screen 1 of 4: who the app is for. Prefilled from mission.config.ts; saved
// to data/profile.json. Home redirects here until it's done.
export default function OnboardPage() {
  return (
    <Column>
      <LogoHeader step={1} of={3} />
      <Title sub="We'll build your study plan around you.">Tell us about yourself</Title>
      <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
        <OnboardForm />
      </Suspense>
    </Column>
  );
}

function Pills({ name, options, value, cols }: { name: string; options: readonly { value: string; label: string }[]; value: string | null; cols: string }) {
  return (
    <div className={`grid gap-2 ${cols}`}>
      {options.map((o) => (
        <label key={o.value} className={pill}>
          <input type="radio" name={name} value={o.value} defaultChecked={o.value === value} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

async function OnboardForm() {
  const profile = await getProfile();
  const about = splitPersona(profile?.persona ?? mission.learner.persona);
  const defaults = {
    name: profile?.learnerName ?? mission.learner.name,
    goal: profile?.goal ?? mission.learner.goal,
    topic: profile?.topic ?? mission.topic,
    level: (profile?.level ?? mission.level) as string,
  };

  return (
    <form action={saveOnboarding} className="grid gap-6">
      <div className={`${cardClass} grid gap-5`}>
        <input type="hidden" name="persona" value={about.base} />
        <label className="grid gap-2">
          <span className="field-label">Full Name</span>
          <input name="name" required maxLength={40} defaultValue={defaults.name} autoComplete="off" className={input} />
        </label>
        <label className="grid gap-2">
          <span className="field-label">Target Exam</span>
          <input name="topic" maxLength={120} defaultValue={defaults.topic} autoComplete="off" className={input} />
        </label>
        <label className="grid gap-2">
          <span className="field-label">Why are you studying?</span>
          <textarea name="goal" rows={5} maxLength={200} defaultValue={defaults.goal} className={input} />
        </label>
        <fieldset className="grid gap-2">
          <legend className="field-label mb-2">Current Skill Level</legend>
          <Pills
            name="level"
            value={defaults.level}
            cols="grid-cols-3"
            options={[
              { value: "beginner", label: "Beginner" },
              { value: "intermediate", label: "Intermediate" },
              { value: "advanced", label: "Advanced" },
            ]}
          />
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="field-label mb-1">Which exam topic feels toughest?</legend>
          <p className="mb-1 text-xs text-ink-muted">Florida&apos;s heaviest topics. Your practice leans toward the one you pick.</p>
          <Pills name="focus" value={about.focus} cols="grid-cols-2" options={FOCUS_TOPICS.map((t) => ({ value: t, label: t }))} />
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="field-label mb-2">Study language</legend>
          <Pills name="language" value={about.language} cols="grid-cols-2" options={LANGUAGES} />
        </fieldset>
      </div>
      <button type="submit" className={navyButton} data-step="save-profile">
        Save &amp; Continue →
      </button>
    </form>
  );
}
