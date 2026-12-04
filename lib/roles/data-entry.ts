import { scoreTasks } from "./accountant";
import {
  NOTICE_OPTIONS,
  type Application,
  type Role,
  type ScoreLine,
  type ScoreResult,
  type TaskGroup,
} from "./types";

/** Monthly pay for this role (LKR, gross). Scored against these, not the accountant budget in Settings. */
export const DATA_ENTRY_SALARY = { target: 35_000, max: 40_000 };

/* ------------------------------------------------------------------ */
/* The work. Most posting is automated (Square, bank feeds, app);      */
/* this person keeps the data clean and clears the exceptions.        */
/* weight: 3 = core, 2 = important, 1 = normal                        */
/* ------------------------------------------------------------------ */

const taskGroups: TaskGroup[] = [
  {
    id: "daily",
    title: "Daily",
    tasks: [
      { id: "d_supplier_bills", label: "Enter supplier invoices and delivery notes, checking quantities and prices against the order", weight: 3 },
      { id: "d_sales_match", label: "Match each outlet's POS sales to cash, card settlements and Uber orders, and list any differences", weight: 3 },
      { id: "d_petty_cash", label: "Enter petty cash spending and check every entry has a receipt", weight: 2 },
      { id: "d_exceptions", label: "Clear items the system couldn't match automatically (unknown payments, missing invoices, duplicates)", weight: 3 },
      { id: "d_wastage", label: "Enter wastage, staff meals and stock transfers between outlets", weight: 1 },
      { id: "d_franchise", label: "Enter stock sent to franchise outlets so it can be invoiced", weight: 2 },
    ],
  },
  {
    id: "weekly",
    title: "Weekly",
    tasks: [
      { id: "w_bank_recon", label: "Bank reconciliation: tick off bank statement lines against the books and follow up unmatched items", weight: 3 },
      { id: "w_card_uber", label: "Check card settlements and Uber payouts against sales, including commissions and refunds", weight: 3 },
      { id: "w_attendance", label: "Check staff attendance and hours (incl. OT) against the roster before payroll", weight: 2 },
      { id: "w_supplier_stmt", label: "Match supplier statements to invoices and payments and flag differences", weight: 2 },
      { id: "w_chase", label: "Call or message outlets and suppliers in Sinhala/English to get missing receipts and documents", weight: 2 },
    ],
  },
  {
    id: "monthly",
    title: "Monthly",
    tasks: [
      { id: "m_stock_count", label: "Enter month-end stock counts by outlet and list the differences", weight: 2 },
      { id: "m_open_items", label: "Keep an open-items list of unresolved differences, with who is fixing each one", weight: 2 },
      { id: "m_filing", label: "Scan, name and file invoices, receipts and statements so anything can be found in a minute", weight: 1 },
    ],
  },
  {
    id: "technical",
    title: "Tools",
    tasks: [
      { id: "t_lookups", label: "Use VLOOKUP / XLOOKUP, filters and pivot tables in Excel or Google Sheets", weight: 3 },
      { id: "t_exports", label: "Download and clean exports from a POS, bank or accounting system", weight: 2 },
      { id: "t_cloud", label: "Post entries in an accounting system (e.g. QuickBooks, Xero, Zoho)", weight: 1 },
    ],
  },
];

/* ------------------------------------------------------------------ */

const EDUCATION = [
  { value: "al_commerce", label: "A/Ls — Commerce stream", points: 8 },
  { value: "al_other", label: "A/Ls — other stream", points: 5 },
  { value: "aat_progress", label: "AAT — in progress", points: 10 },
  { value: "aat_finalist", label: "AAT — passed finalist", points: 9 },
  { value: "degree_progress", label: "Accounting / business degree — in progress", points: 10 },
  { value: "degree", label: "Accounting / business degree — completed", points: 8 },
  { value: "pro_part", label: "CA / CIMA / ACCA — part-qualified", points: 6 },
  { value: "none", label: "O/Ls or other", points: 2 },
];

const YEARS = [
  { value: "none", label: "No work experience yet", points: 2 },
  { value: "lt1", label: "Less than 1 year", points: 7 },
  { value: "1_2", label: "1–2 years", points: 13 },
  { value: "3_5", label: "3–5 years", points: 15 },
  { value: "5plus", label: "More than 5 years", points: 12 },
];

const SOFTWARE = [
  { value: "excel", label: "Excel" },
  { value: "gsheets", label: "Google Sheets" },
  { value: "qbo", label: "QuickBooks" },
  { value: "xero", label: "Xero" },
  { value: "zoho", label: "Zoho Books" },
  { value: "tally", label: "Tally" },
  { value: "pos", label: "A POS system (Square, etc.)" },
  { value: "other", label: "Other" },
];

const EXCEL = [
  { value: "basic", label: "Basic — typing data and simple sums", points: 3 },
  { value: "intermediate", label: "Intermediate — VLOOKUP / XLOOKUP, filters, pivot tables", points: 12 },
  { value: "advanced", label: "Advanced — I build reconciliations from raw exports", points: 15 },
];

function pts<T extends { value: string; points: number }>(list: T[], v: unknown) {
  return list.find((o) => o.value === v)?.points ?? 0;
}
function arr(v: unknown): string[] {
  return Array.isArray(v) ? v : typeof v === "string" && v ? [v] : [];
}
const lkrN = (n: number) => `LKR ${Math.round(n).toLocaleString("en-US")}`;

function score(app: Application): ScoreResult {
  const p = app.profile;
  const lines: ScoreLine[] = [];
  const flags: string[] = [];
  const strengths: string[] = [];

  // Task checklist (30)
  const t = scoreTasks(taskGroups, app.tasks);
  lines.push({ label: "Divide task checklist", points: Math.round(t.ratio * 300) / 10, max: 30, note: `${t.experienced}/${t.total} done before` });
  if (t.coreCannot >= 3) flags.push(`Can't do ${t.coreCannot} core tasks`);
  if (t.ratio >= 0.85) strengths.push("Has done most of the task list");

  // Experience (15)
  lines.push({ label: "Data entry / accounts experience", points: pts(YEARS, p.years), max: 15, note: YEARS.find((o) => o.value === p.years)?.label });
  if (p.years === "none") flags.push("No work experience");

  // Excel (15)
  const ex = pts(EXCEL, p.excel);
  lines.push({ label: "Excel / Google Sheets", points: ex, max: 15, note: EXCEL.find((o) => o.value === p.excel)?.label });
  if (p.excel === "basic") flags.push("Only basic Excel — reconciliations need lookups");
  if (p.excel === "advanced") strengths.push("Advanced Excel");

  // Education (10)
  lines.push({ label: "Education", points: pts(EDUCATION, p.education), max: 10, note: EDUCATION.find((o) => o.value === p.education)?.label });
  if (p.education === "pro_part") flags.push("Part-qualified professional — may outgrow a data entry role quickly");

  // Systems (5)
  const sw = arr(p.software);
  const sys = Math.min(5, (sw.some((s) => ["qbo", "xero", "zoho"].includes(s)) ? 3 : sw.includes("tally") ? 1 : 0) + (sw.includes("pos") ? 2 : 0));
  lines.push({ label: "Accounting software / POS", points: sys, max: 5 });

  // Accuracy & speed (5)
  const acc = (p.typing === "fast" ? 2 : p.typing === "average" ? 1 : 0) + (p.accuracy_check === "always" ? 3 : p.accuracy_check === "sometimes" ? 1 : 0);
  lines.push({ label: "Typing speed & checking own work", points: acc, max: 5 });
  if (p.accuracy_check === "never") flags.push("Doesn't check own entries");

  // Language (5)
  const lang = (p.sinhala === "fluent" ? 3 : p.sinhala === "conversational" ? 1 : 0) + (p.english === "good" || p.english === "strong" ? 2 : p.english === "basic" ? 1 : 0);
  lines.push({ label: "Sinhala & English", points: lang, max: 5 });
  if (p.sinhala === "none") flags.push("No spoken Sinhala (needed for outlets and suppliers)");

  // Stability (5)
  const stab = p.short_stints === "0" ? 5 : p.short_stints === "1" ? 3 : 0;
  lines.push({ label: "Job stability", points: stab, max: 5 });
  if (p.short_stints === "2plus") flags.push("Several job moves of under a year");

  // Availability (5)
  const n = NOTICE_OPTIONS.find((o) => o.value === app.noticePeriod);
  lines.push({ label: "Availability", points: n?.points ?? 0, max: 5, note: n?.label });

  // Salary vs this role's pay (5)
  const ask = app.salaryExpectation;
  let sal = 5;
  let salNote = "Within budget";
  if (ask > DATA_ENTRY_SALARY.max) {
    const over = (ask - DATA_ENTRY_SALARY.max) / DATA_ENTRY_SALARY.max;
    sal = over <= 0.15 ? (app.salaryNegotiable ? 3 : 2) : 0;
    salNote = `${Math.round(over * 100)}% over ${lkrN(DATA_ENTRY_SALARY.max)}`;
    if (sal === 0) flags.push("Salary expectation well above budget");
  }
  lines.push({ label: "Salary vs budget", points: sal, max: 5, note: salNote });

  // Last pay — informational flag only
  const last = Number(p.last_salary) || 0;
  if (last > DATA_ENTRY_SALARY.max * 1.25) flags.push(`Last salary (${lkrN(last)}) well above this role — may not stay`);

  if (!app.cvFile) flags.push("No CV uploaded");

  const total = Math.min(100, Math.round(lines.reduce((s, l) => s + l.points, 0)));
  const band = total >= 75 ? "strong" : total >= 60 ? "possible" : "weak";
  return { total, lines, flags, strengths, band };
}

export const dataEntry: Role = {
  slug: "data-entry",
  title: "Data Entry & Reconciliation Operator",
  open: true,
  cvRequired: true,
  salaryHint: "35,000",
  team: "Finance",
  location: "Colombo, Sri Lanka · on-site",
  summary:
    "Keep Divide's numbers clean: enter supplier bills and receipts, match sales to cash, card and Uber, and clear whatever our systems can't match automatically.",
  about: [
    "Most of our bookkeeping is automated. Your job is to enter what the systems can't, check the matches, and chase down anything that doesn't add up.",
    "Daily work: supplier invoices, petty cash, matching POS sales to cash, card and Uber, and clearing the exceptions list.",
    "You'll need to be careful, quick in Excel or Google Sheets, and comfortable calling outlets and suppliers.",
    "Please have your CV ready to upload (PDF, Word or a photo). The application takes about 8 minutes.",
  ],
  profileSections: [
    {
      title: "Background & past work",
      questions: [
        { id: "dob", label: "Date of birth", type: "date", required: true },
        { id: "education", label: "Highest education", type: "select", options: EDUCATION, required: true },
        { id: "years", label: "Years of data entry, accounts or office admin work", type: "select", options: YEARS, required: true },
        {
          id: "last_workplace",
          label: "Current or last workplace",
          help: "If you haven't worked before, write \"None\".",
          type: "text",
          required: true,
          maxLength: 150,
          placeholder: "e.g. ABC Distributors (Pvt) Ltd, Colombo 10",
        },
        { id: "last_job_title", label: "Your job title there", type: "text", required: true, maxLength: 100, placeholder: "e.g. Accounts Assistant" },
        { id: "last_period", label: "From – to", type: "text", required: true, maxLength: 60, placeholder: "e.g. Jan 2024 – Nov 2026 (or 'to date')" },
        {
          id: "last_salary",
          label: "Monthly salary you received there (LKR, gross)",
          help: "Enter 0 if you haven't been paid a salary before.",
          type: "number",
          required: true,
          placeholder: "e.g. 32,000",
        },
        {
          id: "other_workplaces",
          label: "Other previous workplaces (optional)",
          type: "textarea",
          maxLength: 600,
          placeholder: "Workplace, job title, dates — one per line",
        },
        {
          id: "short_stints",
          label: "In the last 5 years, how many jobs did you leave within a year?",
          type: "select",
          required: true,
          options: [
            { value: "0", label: "None" },
            { value: "1", label: "One" },
            { value: "2plus", label: "Two or more" },
          ],
        },
      ],
    },
    {
      title: "Skills",
      questions: [
        { id: "excel", label: "Excel / Google Sheets level", type: "select", options: EXCEL, required: true },
        { id: "software", label: "Software you've used", type: "multi", options: SOFTWARE, required: true },
        {
          id: "typing",
          label: "Typing speed",
          type: "select",
          required: true,
          options: [
            { value: "fast", label: "Fast — I type without looking" },
            { value: "average", label: "Average" },
            { value: "slow", label: "Slow" },
          ],
        },
        {
          id: "accuracy_check",
          label: "After entering a batch, do you check totals against the source documents?",
          type: "select",
          required: true,
          options: [
            { value: "always", label: "Always" },
            { value: "sometimes", label: "Sometimes" },
            { value: "never", label: "Not usually" },
          ],
        },
        {
          id: "sinhala",
          label: "Spoken Sinhala",
          type: "select",
          required: true,
          options: [
            { value: "fluent", label: "Fluent" },
            { value: "conversational", label: "Conversational" },
            { value: "none", label: "None" },
          ],
        },
        {
          id: "english",
          label: "Written English",
          type: "select",
          required: true,
          options: [
            { value: "strong", label: "Strong" },
            { value: "good", label: "Good" },
            { value: "basic", label: "Basic" },
          ],
        },
        {
          id: "recon_explain",
          label: "Card sales on the POS show LKR 52,400 for the day, but the bank settlement is LKR 50,950. In 2–3 sentences, what would you check?",
          type: "textarea",
          required: true,
          maxLength: 600,
        },
      ],
    },
  ],
  taskGroups,
  score: (app) => score(app),
};
