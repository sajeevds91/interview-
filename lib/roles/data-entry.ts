import { scoreSalary, scoreTasks } from "./accountant";
import {
  NOTICE_OPTIONS,
  type Application,
  type Role,
  type ScoreLine,
  type ScoreResult,
  type ScoreSettings,
  type TaskGroup,
} from "./types";

/* ------------------------------------------------------------------ */
/* Data entry & reconciliation work at Divide                          */
/* weight: 3 = core to the role, 2 = important, 1 = normal             */
/* ------------------------------------------------------------------ */

const taskGroups: TaskGroup[] = [
  {
    id: "daily",
    title: "Daily",
    tasks: [
      { id: "d_pos_entry", label: "Enter each outlet's daily POS sales into the books / spreadsheets", weight: 3 },
      { id: "d_pos_match", label: "Match POS sales with cash, card settlements and Uber payouts, and list any differences", weight: 3 },
      { id: "d_supplier_inv", label: "Enter supplier invoices and match them to delivery notes (GRNs)", weight: 3 },
      { id: "d_petty_cash", label: "Record petty cash vouchers and check each one has a receipt", weight: 2 },
      { id: "d_wastage", label: "Record wastage, spoilage and stock transfers between outlets", weight: 2 },
      { id: "d_franchise_inv", label: "Enter invoices for stock sent to franchise outlets", weight: 2 },
      { id: "d_filing", label: "Scan, name and file invoices and receipts in Google Drive", weight: 2 },
    ],
  },
  {
    id: "weekly",
    title: "Weekly",
    tasks: [
      { id: "w_bank_recon", label: "Reconcile bank statement transactions against the books", weight: 3 },
      { id: "w_card_uber", label: "Check card settlement and Uber reports against sales, including commissions", weight: 2 },
      { id: "w_supplier_bal", label: "Update supplier balances and list invoices due for payment", weight: 2 },
      { id: "w_stock_sheets", label: "Enter outlet stock count sheets into spreadsheets", weight: 2 },
      { id: "w_attendance", label: "Enter staff attendance and hours for payroll", weight: 2 },
      { id: "w_missing_docs", label: "Follow up outlet staff and suppliers for missing receipts and invoices", weight: 2 },
    ],
  },
  {
    id: "monthly",
    title: "Monthly",
    tasks: [
      { id: "m_supplier_stmt", label: "Match supplier statements to invoices, payments and credit notes", weight: 3 },
      { id: "m_stock_count", label: "Help with month-end stock counts at outlets", weight: 2 },
      { id: "m_unmatched_list", label: "Prepare a list of unmatched or unexplained items for the accountant", weight: 2 },
    ],
  },
  {
    id: "skills",
    title: "Skills",
    tasks: [
      { id: "s_fast_accurate", label: "Type fast and accurately from paper invoices, receipts and count sheets", weight: 3 },
      { id: "s_excel", label: "Excel / Google Sheets: filters, VLOOKUP / XLOOKUP, SUMIF and pivot tables", weight: 3 },
      { id: "s_exports", label: "Download reports from a POS, online banking or delivery app portal (CSV / Excel)", weight: 2 },
      { id: "s_accounting_sw", label: "Post entries in an accounting package (QuickBooks, Xero, Zoho, Tally, etc.)", weight: 2 },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Short background questions                                          */
/* ------------------------------------------------------------------ */

const EDUCATION = [
  { value: "degree", label: "Degree / HND in accounting, finance or business", points: 10 },
  { value: "degree_progress", label: "Degree / HND in progress", points: 9 },
  { value: "aat_3", label: "AAT Level III / passed finalist", points: 10 },
  { value: "aat_12", label: "AAT Level I or II", points: 8 },
  { value: "al_commerce", label: "A/L — Commerce stream", points: 7 },
  { value: "al_other", label: "A/L — other stream", points: 4 },
  { value: "ol", label: "O/L only", points: 1 },
  { value: "other", label: "Other", points: 3 },
];

const YEARS = [
  { value: "none", label: "None yet", points: 2 },
  { value: "lt1", label: "Less than 1 year", points: 7 },
  { value: "1_2", label: "1–2 years", points: 13 },
  { value: "3_5", label: "3–5 years", points: 15 },
  { value: "5plus", label: "More than 5 years", points: 12 },
];

const INDUSTRIES = [
  { value: "fnb", label: "Food & beverage / cafés / restaurants" },
  { value: "retail", label: "Retail / supermarket" },
  { value: "multi_outlet", label: "Other multi-branch business" },
  { value: "acct_firm", label: "Accounting / audit firm" },
  { value: "office", label: "Other office / admin work" },
  { value: "none", label: "No work experience yet" },
];
const RELEVANT = ["fnb", "retail", "multi_outlet", "acct_firm"];

const SOFTWARE = [
  { value: "excel", label: "Excel" },
  { value: "gsheets", label: "Google Sheets" },
  { value: "qbo", label: "QuickBooks" },
  { value: "xero", label: "Xero" },
  { value: "zoho", label: "Zoho Books" },
  { value: "tally", label: "Tally" },
  { value: "sage", label: "Sage / Peachtree" },
  { value: "erp", label: "An ERP (SAP, Odoo, etc.)" },
  { value: "pos", label: "A POS system (Square, Petpooja, etc.)" },
];
const ACCOUNTING_SW = ["qbo", "xero", "zoho", "tally", "sage", "erp"];

const TYPING = [
  { value: "lt30", label: "Under 30 words a minute", points: 1 },
  { value: "30_45", label: "30–45", points: 4 },
  { value: "45_60", label: "45–60", points: 6 },
  { value: "60plus", label: "Over 60", points: 7 },
  { value: "unsure", label: "Not sure", points: 3 },
];

const EXCEL = [
  { value: "basic", label: "Basic — typing data and simple totals", points: 2 },
  { value: "intermediate", label: "Intermediate — filters, SUMIF, VLOOKUP", points: 6 },
  { value: "advanced", label: "Advanced — pivot tables, XLOOKUP, reconciling two exports", points: 8 },
];

function pts<T extends { value: string; points: number }>(list: T[], v: unknown) {
  return list.find((o) => o.value === v)?.points ?? 0;
}
const label = (list: { value: string; label: string }[], v: unknown) => list.find((o) => o.value === v)?.label;
const arr = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === "string" && v ? [v] : []);

function score(app: Application, settings: ScoreSettings): ScoreResult {
  const p = app.profile;
  const lines: ScoreLine[] = [];
  const flags: string[] = [];
  const strengths: string[] = [];

  // Task checklist (35)
  const t = scoreTasks(taskGroups, app.tasks);
  lines.push({ label: "Divide task checklist", points: Math.round(t.ratio * 35 * 10) / 10, max: 35, note: `${t.experienced}/${t.total} done before` });
  if (t.coreCannot >= 3) flags.push(`Can't do ${t.coreCannot} core tasks`);
  if (t.ratio >= 0.85) strengths.push("Has done most of the Divide task list");

  // Experience (15)
  lines.push({ label: "Data entry / accounts experience", points: pts(YEARS, p.years), max: 15, note: label(YEARS, p.years) });
  if (p.years === "none") flags.push("No data entry or accounts experience");

  // Excel (8) + typing (7)
  lines.push({ label: "Excel / Google Sheets", points: pts(EXCEL, p.excel), max: 8, note: label(EXCEL, p.excel) });
  lines.push({ label: "Typing speed", points: pts(TYPING, p.typing), max: 7, note: label(TYPING, p.typing) });
  if (p.excel === "basic") flags.push("Only basic Excel / Google Sheets");
  if (p.typing === "lt30") flags.push("Typing under 30 words a minute");
  if (p.excel === "advanced" && ["45_60", "60plus"].includes(String(p.typing))) strengths.push("Fast typist with strong spreadsheet skills");

  // Education (10)
  lines.push({ label: "Education", points: pts(EDUCATION, p.education), max: 10, note: label(EDUCATION, p.education) });

  // Industry (5)
  const ind = arr(p.industry);
  const i = ind.includes("fnb") ? 5 : ind.some((x) => RELEVANT.includes(x)) ? 4 : ind.includes("office") ? 2 : 0;
  lines.push({ label: "Industry background", points: i, max: 5, note: ind.map((v) => label(INDUSTRIES, v) ?? v).join(", ") });
  if (ind.includes("fnb")) strengths.push("F&B background");

  // Software (5)
  const sw = arr(p.software);
  const hasAcct = sw.some((s) => ACCOUNTING_SW.includes(s));
  const swPts = Math.min(5, (hasAcct ? 3 : 0) + (sw.includes("excel") || sw.includes("gsheets") ? 1 : 0) + (sw.includes("pos") ? 1 : 0));
  lines.push({ label: "Software used", points: swPts, max: 5, note: sw.map((v) => label(SOFTWARE, v) ?? v).join(", ") });

  // Language & outlet visits (5)
  const ws =
    (p.sinhala === "fluent" ? 2 : p.sinhala === "conversational" ? 1 : 0) +
    (p.english === "good" || p.english === "strong" ? 1 : 0) +
    (p.outlet_visits === "yes" ? 2 : 0);
  lines.push({ label: "Language & outlet visits", points: ws, max: 5 });
  if (p.outlet_visits === "no") flags.push("Not willing to visit outlets");
  if (p.sinhala === "none") flags.push("No spoken Sinhala (needed with outlet staff and suppliers)");
  if (p.english === "basic") flags.push("Basic English reading / writing");
  if (p.short_stints === "2plus") flags.push("Several job moves of under a year");

  // Availability (5)
  const n = NOTICE_OPTIONS.find((o) => o.value === app.noticePeriod);
  lines.push({ label: "Availability", points: n?.points ?? 0, max: 5, note: n?.label });

  // Salary (5)
  const sal = scoreSalary(app, settings);
  lines.push({ label: "Salary vs budget", points: sal.points, max: 5, note: sal.note });
  if (sal.points === 0) flags.push("Salary expectation well above budget");
  const last = app.work?.lastSalary;
  if (last && app.salaryExpectation > last * 1.6)
    flags.push(`Asking ${Math.round((app.salaryExpectation / last - 1) * 100)}% more than last salary`);

  const total = Math.min(100, Math.round(lines.reduce((s, l) => s + l.points, 0)));
  const band = total >= 75 ? "strong" : total >= 60 ? "possible" : "weak";
  return { total, lines, flags, strengths, band };
}

export const dataEntry: Role = {
  slug: "data-entry",
  title: "Data Entry Operator",
  active: true,
  headlineQuestion: "education",
  cvRequired: true,
  allowFirstJob: false,
  salaryPlaceholder: "35,000",
  team: "Finance",
  location: "Colombo, Sri Lanka · on-site with outlet visits",
  summary:
    "Accurate, fast data entry and day-to-day reconciliations for Divide's outlets — sales, cash, card and Uber settlements, supplier invoices and stock sheets.",
  about: [
    "You'll enter and check the numbers behind Divide's outlets: daily sales, cash, card and Uber settlements, supplier invoices, petty cash and stock sheets.",
    "Most reporting is automated. Your job is to make sure what goes in is complete and correct, and to flag anything that doesn't match.",
    "You'll work with our accountant and outlet staff, and sometimes visit outlets for stock counts.",
    "The application takes about 10 minutes. You'll need your CV ready to upload (PDF, Word or a photo).",
  ],
  profileSections: [
    {
      title: "Education & skills",
      description: "Keep it short — the next section covers the actual work.",
      questions: [
        { id: "education", label: "Highest education / qualification", type: "select", options: EDUCATION, required: true },
        { id: "years", label: "Experience in data entry, accounts or bookkeeping", type: "select", options: YEARS, required: true },
        { id: "industry", label: "Where have you worked?", type: "multi", options: INDUSTRIES, required: true },
        { id: "software", label: "Software you've used for work", type: "multi", options: SOFTWARE, required: true },
        { id: "excel", label: "Excel / Google Sheets level", type: "select", options: EXCEL, required: true },
        { id: "typing", label: "Typing speed", type: "select", options: TYPING, required: true },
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
          label: "Reading & writing English",
          type: "select",
          required: true,
          options: [
            { value: "strong", label: "Strong" },
            { value: "good", label: "Good" },
            { value: "basic", label: "Basic" },
          ],
        },
        { id: "outlet_visits", label: "Are you willing to visit outlets for stock counts and document collection?", type: "yesno", required: true },
        {
          id: "recon_example",
          label:
            "Quick question: the bank shows a cash deposit of Rs 48,500, but the POS shows cash sales of Rs 50,000 for that day. In 2–3 sentences, what would you check?",
          type: "textarea",
          required: true,
          maxLength: 800,
        },
      ],
    },
  ],
  taskGroups,
  score,
};
