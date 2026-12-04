import "server-only";
import { db } from "./db";
import type { RoleBudget } from "./roles/types";

export type Settings = {
  companyName: string;
  interviewerName: string;
  /** "jitsi" = auto-generate a free Jitsi Meet room per interview; "fixed" = use meetingUrl */
  meetingMode: "jitsi" | "fixed";
  meetingUrl: string;
  durationMinutes: number;
  /** 0 = Sunday … 6 = Saturday */
  workingDays: number[];
  dayStart: string; // "10:00" Colombo time
  dayEnd: string; // "16:00"
  daysAhead: number;
  minNoticeHours: number;
  /** Legacy single budget (used by the accountant role before per-role budgets existed). */
  salaryBudgetMin: number;
  salaryBudgetMax: number;
  /** Salary budget per role slug, LKR per month. */
  roleBudgets: Record<string, RoleBudget>;
  /** Auto-send an interview booking link when score >= this and there are no red flags. 0 = off */
  autoInviteThreshold: number;
  inviteNote: string;
  sendRejectionEmails: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  companyName: "Divide",
  interviewerName: "the Divide team",
  meetingMode: "jitsi",
  meetingUrl: "",
  durationMinutes: 30,
  workingDays: [1, 2, 3, 4, 5],
  dayStart: "10:00",
  dayEnd: "16:00",
  daysAhead: 10,
  minNoticeHours: 24,
  salaryBudgetMin: 0,
  salaryBudgetMax: 0,
  roleBudgets: {
    "data-entry": { salaryBudgetMin: 30000, salaryBudgetMax: 45000 },
    barista: { salaryBudgetMin: 30000, salaryBudgetMax: 40000 },
    "senior-barista": { salaryBudgetMin: 45000, salaryBudgetMax: 65000 },
  },
  autoInviteThreshold: 0,
  inviteNote: "",
  sendRejectionEmails: true,
};

export async function getSettings(): Promise<Settings> {
  const s = await db.get<Settings>("settings", "main");
  return { ...DEFAULT_SETTINGS, ...(s ?? {}), roleBudgets: { ...DEFAULT_SETTINGS.roleBudgets, ...(s?.roleBudgets ?? {}) } };
}

export function budgetFor(s: Settings, roleSlug: string): RoleBudget {
  return (
    s.roleBudgets[roleSlug] ??
    (roleSlug === "accountant" ? { salaryBudgetMin: s.salaryBudgetMin, salaryBudgetMax: s.salaryBudgetMax } : { salaryBudgetMin: 0, salaryBudgetMax: 0 })
  );
}

export async function saveSettings(s: Settings) {
  await db.put("settings", "main", s);
}
