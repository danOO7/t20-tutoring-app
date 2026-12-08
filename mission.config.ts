// Your mission, in one file. This is the first place to personalize: who the
// app is for, what they're learning, what the practice looks like, and which
// features (src/features/) are turned on. Nothing here needs a restart beyond
// the usual dev-server reload.

export type Level = "beginner" | "intermediate" | "advanced";
export type QuestionType = "multiple_choice" | "fill_in" | "short_answer" | "scenario" | "flashcard";
export type MaterialKind = "text" | "photo" | "pdf";
export type FeedbackTone = "encouraging" | "direct" | "playful";
/** "quiz": the question form. "game": the team's game from src/features/game/team/ (multiple choice only). */
export type PracticeMode = "quiz" | "game";

export interface MissionConfig {
  appName: string;
  tagline: string;
  learner: { name: string; persona: string; goal: string }; // screen 1
  topic: string;
  level: Level; // screen 1
  material: { kinds: MaterialKind[]; prompt: string; examples: string }; // screen 2
  practice: { questionTypes: QuestionType[]; count: number; mode?: PracticeMode }; // screen 3
  feedback: { tone: FeedbackTone }; // screen 4
  features: string[]; // ids from src/features
  theme: { accent: string; headingFont?: string };
}

export const mission: MissionConfig = {
  appName: "DealReady",
  tagline: "Florida real estate license prep, built around you.",
  learner: {
    name: "Jorge",
    persona: "a former software engineer changing careers into real estate, studying at night after work",
    goal: "Career change from software engineering into real estate. Finished my 63-hour pre-license course; brokerage questions still trip me up. I need 75 of 100 to pass.",
  },
  topic: "Florida Real Estate License Exam",
  level: "beginner",
  material: {
    kinds: ["text", "photo", "pdf"],
    prompt: "Upload your study material",
    examples: "Paste chapter text, questions, or key terms here…",
  },
  practice: { questionTypes: ["multiple_choice"], count: 5, mode: "game" },
  feedback: { tone: "direct" },
  features: [],
  theme: { accent: "#1B3A6B" },
};
