// Screen 1's diagnostic and language picks ride along in the profile's
// "about the learner" line, so the AI pitches questions (and language) to them.
export const FOCUS_TOPICS = ["Contracts", "Brokerage Activities", "Residential Mortgages", "Property Rights"] as const;
export const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Spanish", label: "Español" },
] as const;

export function splitPersona(persona: string): { base: string; focus: string | null; language: string } {
  const parts = persona.split(";").map((p) => p.trim());
  let focus: string | null = null;
  let language = "English";
  const base: string[] = [];
  for (const p of parts) {
    const f = /^toughest topic:\s*(.+)$/i.exec(p);
    const l = /^language:\s*(.+)$/i.exec(p);
    if (f) focus = f[1];
    else if (l) language = l[1];
    else if (p) base.push(p);
  }
  return { base: base.join("; "), focus, language };
}

export function joinPersona(base: string, focus: string | null, language: string): string {
  return [base, focus ? `toughest topic: ${focus}` : "", `language: ${language}`].filter(Boolean).join("; ").slice(0, 200);
}
