import type { SpinResult } from "@/types";
import { formatChallengeSentence } from "./spin";

export type ChallengeLevel = "beginner" | "intermediate" | "advanced";

export const LEVEL_LABELS: Record<ChallengeLevel, string> = {
  beginner: "مبتدئ",
  intermediate: "متوسط",
  advanced: "محترف",
};

/** Suggested focus timer (minutes) per level — optional in the UI. */
export const LEVEL_TIMER_MINUTES: Record<ChallengeLevel, number> = {
  beginner: 45,
  intermediate: 90,
  advanced: 150,
};

export const CHECKLIST_STEPS = [
  "التحليل",
  "UI/UX",
  "المعمارية وقاعدة البيانات",
  "البناء",
  "الحماية والاختبار",
  "النشر",
  "المراجعة",
] as const;

export const GUIDING_QUESTIONS = [
  "من المستخدم؟",
  "ما المشكلة؟",
  "ما أهم 3 شاشات؟",
  "ما البيانات؟",
  "ماذا يحدث إذا فشل؟",
] as const;

export type ChecklistStep = (typeof CHECKLIST_STEPS)[number];

export interface Challenge {
  id: string;
  createdAt: string;
  sentence: string;
  domain: SpinResult["domain"];
  system: SpinResult["system"];
  tech: SpinResult["tech"];
  domainIndex: number;
  systemIndex: number;
  techIndex: number;
  level: ChallengeLevel;
  checklist: boolean[];
  saved: boolean;
  completed: boolean;
  timerEnabled: boolean;
}

/** Map tech reel index bands → difficulty (presentation heuristic). */
export function levelFromTechIndex(techIndex: number): ChallengeLevel {
  if (techIndex < 34) return "beginner";
  if (techIndex < 67) return "intermediate";
  return "advanced";
}

export function createChallengeFromSpin(result: SpinResult): Challenge {
  const createdAt = new Date().toISOString();
  return {
    id: `ch_${createdAt}_${result.domainIndex}_${result.systemIndex}_${result.techIndex}`,
    createdAt,
    sentence: formatChallengeSentence(result),
    domain: result.domain,
    system: result.system,
    tech: result.tech,
    domainIndex: result.domainIndex,
    systemIndex: result.systemIndex,
    techIndex: result.techIndex,
    level: levelFromTechIndex(result.techIndex),
    checklist: CHECKLIST_STEPS.map(() => false),
    saved: false,
    completed: false,
    timerEnabled: false,
  };
}

export function formatChallengeClipboard(challenge: Challenge): string {
  const lines = [
    challenge.sentence,
    `المستوى: ${LEVEL_LABELS[challenge.level]}`,
    "",
    "Checklist:",
    ...CHECKLIST_STEPS.map((step, index) => {
      const mark = challenge.checklist[index] ? "x" : " ";
      return `- [${mark}] ${step}`;
    }),
    "",
    "أسئلة توجيهية:",
    ...GUIDING_QUESTIONS.map((q) => `- ${q}`),
  ];
  return lines.join("\n");
}

export function emptyChecklist(): boolean[] {
  return CHECKLIST_STEPS.map(() => false);
}
