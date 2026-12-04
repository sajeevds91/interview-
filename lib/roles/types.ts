export type Option = { value: string; label: string };

export type Question = {
  id: string;
  label: string;
  help?: string;
  /** "quiz" = single choice with a right answer; "quizmulti" = tick all correct answers. Answers never reach the browser. */
  type: "select" | "multi" | "yesno" | "text" | "textarea" | "quiz" | "quizmulti";
  options?: Option[];
  /** Correct option value(s) for quiz questions. */
  answer?: string | string[];
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
};

export type TaskAnswer = "experienced" | "can_do" | "cannot";

export const TASK_ANSWERS: { value: TaskAnswer; label: string; short: string }[] = [
  { value: "experienced", label: "I have done this", short: "Done it" },
  { value: "can_do", label: "I can do this / learn it quickly", short: "Can do" },
  { value: "cannot", label: "I can't do this", short: "Can't" },
];

export type Task = {
  id: string;
  label: string;
  /** 1 = normal, 2 = important, 3 = core to the role */
  weight: 1 | 2 | 3;
};

export type TaskGroup = {
  id: string;
  title: string;
  description?: string;
  tasks: Task[];
};

export type StoredFile = { id: string; name: string; type: string; size: number };

export type WorkHistory = {
  lastEmployer: string;
  lastJobTitle: string;
  lastFrom?: string; // YYYY-MM
  lastTo?: string; // YYYY-MM, empty = still working there
  stillThere: boolean;
  lastSalary: number; // LKR per month, 0 when firstJob
  /** No previous job (entry-level roles only). */
  firstJob?: boolean;
  previousWorkplaces?: string;
  reasonForLeaving?: string;
};

export type Application = {
  name: string;
  email: string;
  phone: string;
  location: string;
  dob?: string; // YYYY-MM-DD
  cv?: StoredFile;
  work?: WorkHistory;
  linkedin?: string;
  cvLink?: string;
  noticePeriod: string;
  earliestStart?: string;
  salaryExpectation: number;
  salaryNegotiable: boolean;
  profile: Record<string, string | string[]>;
  tasks: Record<string, TaskAnswer>;
};

export type ScoreSettings = {
  salaryBudgetMin: number;
  salaryBudgetMax: number;
};

export type RoleBudget = ScoreSettings;

export type ScoreLine = { label: string; points: number; max: number; note?: string };

export type ScoreResult = {
  total: number;
  lines: ScoreLine[];
  flags: string[];
  strengths: string[];
  band: "strong" | "possible" | "weak";
};

/** Reading shown to candidates before the knowledge check, so everyone starts knowing the brand. */
export type Primer = {
  title: string;
  intro?: string;
  blocks: { heading: string; text?: string; bullets?: string[] }[];
  /** Label for the "I've read this" tick box. */
  confirm: string;
};

export type Onboarding = {
  /** Where day 1 happens unless the offer says otherwise. */
  defaultStore: string;
  whatToBring: string[];
  firstWeek: { day: string; items: string[] }[];
  /** Admin tick-list, e.g. trainer sign-offs. */
  checklist: string[];
};

export type Role = {
  slug: string;
  title: string;
  /** Inactive roles keep their candidates in the dashboard but stop taking applications. */
  active: boolean;
  /** Profile question shown as "Background" in the candidate list. */
  headlineQuestion: string;
  salaryPlaceholder: string;
  cvRequired: boolean;
  /** Entry-level roles let candidates say this would be their first job. */
  allowFirstJob: boolean;
  /** Extra line added to the interview invitation for this role. */
  interviewNote?: string;
  primer?: Primer;
  onboarding?: Onboarding;
  team: string;
  location: string;
  summary: string;
  about: string[];
  profileSections: { title: string; description?: string; questions: Question[] }[];
  taskGroups: TaskGroup[];
  score: (app: Application, settings: ScoreSettings) => ScoreResult;
};

export const NOTICE_OPTIONS: (Option & { points: number })[] = [
  { value: "immediate", label: "Can start immediately", points: 5 },
  { value: "2w", label: "2 weeks", points: 4 },
  { value: "1m", label: "1 month", points: 3 },
  { value: "2m", label: "2 months", points: 1 },
  { value: "3m", label: "3 months or more", points: 0 },
];

export function noticeLabel(v: string) {
  return NOTICE_OPTIONS.find((o) => o.value === v)?.label ?? v;
}

export function ageFrom(dob?: string, now = new Date()) {
  if (!dob) return undefined;
  const d = new Date(dob + "T00:00:00Z");
  if (isNaN(d.getTime())) return undefined;
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}

/** Fraction of quiz questions answered correctly (multi-answer questions earn partial credit). */
export function quizScore(questions: Question[], answers: Record<string, string | string[]>) {
  const qs = questions.filter((q) => q.type === "quiz" || q.type === "quizmulti");
  if (!qs.length) return { ratio: 0, correct: 0, total: 0 };
  let got = 0;
  let correct = 0;
  for (const q of qs) {
    const right = Array.isArray(q.answer) ? q.answer : [q.answer];
    const given = answers[q.id];
    if (q.type === "quiz") {
      if (given === right[0]) { got++; correct++; }
    } else {
      const picks = Array.isArray(given) ? given : [];
      const hits = picks.filter((p) => right.includes(p)).length;
      const misses = picks.length - hits;
      const part = Math.max(0, (hits - misses) / right.length);
      got += part;
      if (part === 1) correct++;
    }
  }
  return { ratio: got / qs.length, correct, total: qs.length };
}

/** Removes quiz answers so the role can be sent to the browser. */
export function stripAnswers<T extends { profileSections: { questions: Question[] }[] }>(role: T): T {
  return {
    ...role,
    profileSections: role.profileSections.map((s) => ({ ...s, questions: s.questions.map(({ answer, ...q }) => q) })),
  };
}
