import { COLOMBO_STORES } from "../stores";
import { scoreSalary, scoreTasks } from "./accountant";
import {
  NOTICE_OPTIONS,
  quizScore,
  type Application,
  type Onboarding,
  type Option,
  type Primer,
  type Question,
  type Role,
  type ScoreLine,
  type ScoreResult,
  type ScoreSettings,
  type TaskAnswer,
  type TaskGroup,
} from "./types";

/* ------------------------------------------------------------------ */
/* "Get to know Divide" — read by every barista applicant              */
/* ------------------------------------------------------------------ */

const BRAND_BLOCKS: Primer["blocks"] = [
  {
    heading: "Who we are",
    text:
      "Divide is a Sri Lankan specialty coffee and matcha café. Our line is “We divide the ordinary from the extraordinary.” — great coffee and matcha, served fast, by people who care about the details.",
  },
  {
    heading: "Our six values",
    bullets: [
      "Speed without compromise — fast, but always excellent.",
      "Craft over shortcuts — we know our beans, our matcha, our milk.",
      "Respect in all directions — guests, team, self.",
      "Clean is kind — clean stations, clean behaviour.",
      "Consistency wins trust — every cup should be repeatable.",
      "Always learning — curious minds create better drinks, and teach others.",
    ],
  },
  {
    heading: "What we serve",
    bullets: [
      "Specialty coffee from roasters we love: Ona Coffee's Raspberry Candy, Proud Mary's Ghost Rider, and Dr. Chan's Elixir.",
      "Ceremonial-style matcha, hot and iced — including Strawberry Matcha and Mango Matcha, the top of our regular menu at Rs 1,500.",
      "Our signature Divide Iced Coffee — Rs 1,400 for a regular.",
      "Espresso classics: flat white, latte, cappuccino, cortado, americano and pour overs.",
    ],
  },
  {
    heading: "How we look after guests",
    bullets: [
      "Smile and greet every guest as they walk in — before anything else.",
      "Take the order, repeat it back, and suggest something if they're unsure.",
      "Aim for each drink in about 3 minutes. If a guest is waiting too long, apologise and tell them how long it will be.",
    ],
  },
  {
    heading: "Our daily standards",
    bullets: [
      "Opening checklist done, with a photo of the store front, within 15 minutes of clocking in.",
      "Beans, milk, matcha and condensed milk counted every day.",
      "Every wasted item logged daily, with the reason.",
      "If something runs out, tell the manager / store lead straight away.",
      "Closing checklist done before clocking out.",
    ],
  },
  {
    heading: "Where you'll work",
    text: `New team members train at Nawam Mawatha and are then rostered across our Colombo stores — ${COLOMBO_STORES.join(", ")}. Your store can change from week to week depending on the roster, so being flexible matters.`,
  },
];

const COFFEE_BASICS: Primer["blocks"][number] = {
  heading: "Coffee basics we'll teach you",
  bullets: [
    "Each coffee uses an 18 g dose of ground coffee.",
    "A good espresso shot takes 20–30 seconds to extract.",
    "Milk is steamed to 60–70 °C — hot, but never boiling.",
    "A hot flat white has 2 shots. An iced matcha latte uses 2 g of matcha.",
    "Taste depends on the beans, the grind size and the water temperature.",
  ],
};

const traineePrimer: Primer = {
  title: "Get to know Divide",
  intro: "Please read this before the next step. It's everything we'd tell you on your first day — and the short quiz after it is based on it.",
  blocks: [...BRAND_BLOCKS, COFFEE_BASICS],
  confirm: "I've read this and I'm happy to work at different Divide stores in Colombo.",
};

const seniorPrimer: Primer = {
  title: "Get to know Divide",
  intro: "Please read this before the next step. The knowledge check after it covers our brand and the technical basics every senior barista should know.",
  blocks: BRAND_BLOCKS,
  confirm: "I've read this and I'm happy to work at different Divide stores in Colombo.",
};

/* ------------------------------------------------------------------ */
/* Knowledge check — from the Divide Barista Exam                      */
/* Answers are stripped before the form is sent to the browser.        */
/* ------------------------------------------------------------------ */

const NOT_SURE: Option = { value: "not_sure", label: "Not sure yet" };
const o = (...labels: string[]): Option[] => labels.map((l) => ({ value: l.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), label: l }));
const v = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

const BRAND_QUIZ: Question[] = [
  { id: "q_iced_price", label: "How much is a regular Divide Iced Coffee?", type: "quiz", options: o("Rs 1,200", "Rs 1,400", "Rs 1,600", "Rs 2,600"), answer: v("Rs 1,400"), required: true },
  { id: "q_top_drink", label: "Which of these is the highest-priced drink on our regular menu?", type: "quiz", options: o("Flat White", "Strawberry Matcha", "Cortado", "Americano"), answer: v("Strawberry Matcha"), required: true },
  {
    id: "q_beans",
    label: "Which of these coffees do we serve at Divide? Tick all that apply.",
    type: "quizmulti",
    options: o("Ona Raspberry Candy", "Lavazza Super Crema", "Ghost Rider (Proud Mary)", "Nescafé Gold", "Dr. Chan's Elixir"),
    answer: [v("Ona Raspberry Candy"), v("Ghost Rider (Proud Mary)"), v("Dr. Chan's Elixir")],
    required: true,
  },
  { id: "q_greet", label: "A guest walks in while you're making a drink. What do you do?", type: "quiz", options: o("Smile and greet them", "Finish the drink first, then greet them", "Wait for them to come to the counter", "Let a teammate deal with it"), answer: v("Smile and greet them"), required: true },
  { id: "q_waiting", label: "A guest has been waiting too long for their drink. What do you do?", type: "quiz", options: o("Apologise and tell them how long it will be", "Say nothing and work faster", "Explain that it's very busy today", "Offer a refund straight away"), answer: v("Apologise and tell them how long it will be"), required: true },
  { id: "q_out_of_stock", label: "An item runs out during your shift. What do you do?", type: "quiz", options: o("Inform the manager / store lead", "Tell guests it's finished and carry on", "Swap in a similar ingredient", "Note it at closing time"), answer: v("Inform the manager / store lead"), required: true },
  { id: "q_wastage", label: "How often must wastage be recorded?", type: "quiz", options: o("Every day, with the reason", "Once a week", "At month end", "Only when it's a large amount"), answer: v("Every day, with the reason"), required: true },
];

const TECH_QUIZ = (withNotSure: boolean): Question[] => {
  const add = (opts: Option[]) => (withNotSure ? [...opts, NOT_SURE] : opts);
  return [
    { id: "q_dose", label: "How many grams of ground coffee go into one of our espresso drinks?", type: "quiz", options: add(o("14 g", "18 g", "22 g", "25 g")), answer: v("18 g"), required: true },
    { id: "q_extraction", label: "How long should an espresso shot take to extract?", type: "quiz", options: add(o("10–15 seconds", "20–30 seconds", "40–50 seconds", "Over a minute")), answer: v("20–30 seconds"), required: true },
    { id: "q_milk_temp", label: "What temperature should milk be steamed to?", type: "quiz", options: add(o("40–50 °C", "60–70 °C", "80–90 °C", "Until it boils")), answer: v("60–70 °C"), required: true },
    { id: "q_flat_white", label: "How many espresso shots go into a hot flat white?", type: "quiz", options: add(o("1 shot", "2 shots", "3 shots")), answer: v("2 shots"), required: true },
    { id: "q_matcha_g", label: "How much matcha goes into an iced matcha latte?", type: "quiz", options: add(o("1 g", "2 g", "5 g", "10 g")), answer: v("2 g"), required: true },
    {
      id: "q_taste",
      label: "What affects how a coffee tastes? Tick all that apply.",
      type: "quizmulti",
      options: o("Grind size", "Colour of the cup", "Water temperature", "The coffee beans", "Price of the drink"),
      answer: [v("Grind size"), v("Water temperature"), v("The coffee beans")],
      required: true,
    },
  ];
};

/* ------------------------------------------------------------------ */
/* Shared "Working at Divide" questions                                */
/* ------------------------------------------------------------------ */

const MULTI_STORE: Question = {
  id: "multi_store",
  label: `You'll train at Nawam Mawatha, then be rostered across our Colombo stores (${COLOMBO_STORES.join(", ")}). Your store can change week to week. Is that OK?`,
  type: "select",
  required: true,
  options: [
    { value: "any", label: "Yes — any Colombo store" },
    { value: "prefer", label: "Yes, but I'd prefer some stores" },
    { value: "one", label: "No — I can only work at one store" },
  ],
};

const STORE_PREF: Question = {
  id: "store_pref",
  label: "Which stores are easiest for you to reach? (optional)",
  type: "multi",
  options: COLOMBO_STORES.map((s) => ({ value: s, label: s })),
};

const COMMUTE: Question = {
  id: "commute",
  label: "How easy is it for you to get to Colombo stores (Colombo 3–7, Rajagiriya)?",
  type: "select",
  required: true,
  options: [
    { value: "nearby", label: "I live nearby" },
    { value: "can", label: "I can commute easily" },
    { value: "difficult", label: "It would be difficult" },
  ],
};

const AVAILABILITY: Question = {
  id: "availability",
  label: "What are you looking for?",
  type: "select",
  required: true,
  options: [
    { value: "full", label: "Full-time" },
    { value: "part", label: "Part-time" },
    { value: "weekends", label: "Weekends only" },
  ],
};

const SHIFTS: Question = {
  id: "shifts",
  label: "Full-time is about 45 hours a week on a rotating roster. Which of these can you work? Tick all that apply.",
  type: "multi",
  required: true,
  options: [
    { value: "opening", label: "Early opening shifts" },
    { value: "closing", label: "Late closing shifts" },
    { value: "weekends", label: "Weekends" },
    { value: "holidays", label: "Poya & public holidays" },
  ],
};

const LANG: Question[] = [
  { id: "sinhala", label: "Spoken Sinhala", type: "select", required: true, options: o("Fluent", "Conversational", "None") },
  { id: "english", label: "Spoken English (with guests)", type: "select", required: true, options: o("Confident", "Good", "Basic") },
];

const SHORT_STINTS: Question = {
  id: "short_stints",
  label: "In the last 3 years, how many jobs did you leave within 6 months?",
  type: "select",
  required: true,
  options: [
    { value: "0", label: "None / this is my first job" },
    { value: "1", label: "One" },
    { value: "2plus", label: "Two or more" },
  ],
};

const FOOD_HYGIENE: Question = { id: "food_hygiene", label: "Do you have a food hygiene / food handling certificate?", type: "yesno", required: true };

const TEXT_BUSY: Question = { id: "busy_hours", label: "How do you handle busy hours, when orders keep coming in?", type: "textarea", required: true, maxLength: 600 };
const TEXT_GOOD: Question = { id: "good_barista", label: "What makes a good barista?", type: "textarea", required: true, maxLength: 600 };
const TEXT_WHY: Question = { id: "why_divide", label: "Why do you want to work at Divide?", type: "textarea", required: true, maxLength: 600 };

/* ------------------------------------------------------------------ */
/* Task checklists                                                     */
/* ------------------------------------------------------------------ */

const traineeTasks: TaskGroup[] = [
  {
    id: "service",
    title: "Guests & service",
    tasks: [
      { id: "t_greet", label: "Greet every guest with a smile as they walk in", weight: 3 },
      { id: "t_order", label: "Take orders, repeat them back and suggest drinks", weight: 3 },
      { id: "t_pos", label: "Take payments on a POS (Square or similar) — cash and card", weight: 2 },
      { id: "t_clean_floor", label: "Keep tables, counters and the seating area clean", weight: 2 },
    ],
  },
  {
    id: "bar",
    title: "Behind the bar",
    tasks: [
      { id: "t_espresso", label: "Grind, tamp and pull an espresso shot", weight: 2 },
      { id: "t_milk", label: "Steam and texture milk", weight: 2 },
      { id: "t_latte_art", label: "Pour basic latte art (a heart)", weight: 1 },
      { id: "t_matcha", label: "Whisk matcha without clumps", weight: 2 },
      { id: "t_recipes", label: "Follow drink recipes exactly, hot and iced", weight: 3 },
    ],
  },
  {
    id: "routines",
    title: "Store routines",
    tasks: [
      { id: "t_open_close", label: "Follow opening and closing checklists", weight: 3 },
      { id: "t_hygiene", label: "Food hygiene: clean hands, clean station, dated and labelled stock (FIFO)", weight: 3 },
      { id: "t_count_waste", label: "Count stock and log wastage at the end of a shift", weight: 2 },
    ],
  },
];

const seniorTasks: TaskGroup[] = [
  {
    id: "bar",
    title: "Coffee & matcha craft",
    tasks: [
      { id: "s_dial_in", label: "Dial in the grinder each morning (dose, yield, time) and taste-check", weight: 3 },
      { id: "s_milk_art", label: "Silky milk and consistent latte art — tulip / rosetta", weight: 3 },
      { id: "s_matcha", label: "Make hot and iced matcha drinks to recipe", weight: 2 },
      { id: "s_pour_over", label: "Brew pour overs (V60 or similar)", weight: 2 },
      { id: "s_speed", label: "Keep drinks to about 3 minutes during a rush without dropping quality", weight: 3 },
      { id: "s_machine", label: "Clean and maintain the espresso machine and grinder (backflush, burrs)", weight: 2 },
    ],
  },
  {
    id: "lead",
    title: "Leading a shift",
    tasks: [
      { id: "s_train", label: "Train new baristas and sign them off on the menu", weight: 3 },
      { id: "s_run_shift", label: "Run a shift: set positions, manage breaks, keep the queue moving", weight: 3 },
      { id: "s_complaints", label: "Handle guest complaints and remakes calmly", weight: 3 },
      { id: "s_spot_checks", label: "Spot-check drinks and checklists done by others", weight: 2 },
    ],
  },
  {
    id: "ops",
    title: "Store operations",
    tasks: [
      { id: "s_open_close", label: "Open and close a store on your own, incl. store-front photo and checklists", weight: 3 },
      { id: "s_cash_up", label: "Cash-up: count the till and match it to POS sales", weight: 2 },
      { id: "s_counts", label: "Daily counts of beans, milk, matcha and condensed milk", weight: 2 },
      { id: "s_waste", label: "Log every wasted item with a reason", weight: 2 },
      { id: "s_ordering", label: "Plan and request stock before it runs out", weight: 2 },
      { id: "s_pos", label: "Square POS: orders, refunds, voids and discounts", weight: 1 },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Onboarding packs                                                    */
/* ------------------------------------------------------------------ */

const BRING = [
  "Your NIC (we'll take a copy)",
  "Your bank account details, for salary and EPF / ETF",
  "Black trousers and closed black shoes (we give you the Divide top and apron)",
  "Hair tied back, short clean nails, no strong perfume",
  "A water bottle — it's a busy, on-your-feet job",
];

const traineeOnboarding: Onboarding = {
  defaultStore: "Nawam Mawatha",
  whatToBring: BRING,
  firstWeek: [
    { day: "Day 1 — Welcome & basics", items: ["Welcome to Divide: our story, values and menu", "Store tour, machine parts and hygiene standards", "Opening checklist and how to greet guests"] },
    { day: "Day 2 — Coffee", items: ["Espresso extraction (18 g, 20–30 s) and grinder basics", "Steaming milk; making lattes and cappuccinos", "Taking orders and repeating them back"] },
    { day: "Day 3 — Matcha & menu", items: ["Whisking matcha with no clumps; hot vs iced drinks", "Using milk, coffee and matcha carefully; reducing wastage", "Suggesting drinks to guests"] },
    { day: "Day 4 — Speed", items: ["Making drinks faster without losing quality", "Handling several orders at once", "Square POS: orders and payments"] },
    { day: "Day 5 — Your own shift", items: ["Daily counts, wastage log and closing checklist", "Practice knowledge check", "Meet your store lead and see your first roster"] },
  ],
  checklist: [
    "Offer letter signed",
    "NIC copy received",
    "Bank details received (salary, EPF / ETF)",
    "Uniform and apron issued",
    "Added to the roster and team WhatsApp group",
    "Square POS login created",
    "Day 1: values, hygiene and store tour done",
    "Knowledge check passed (80%+) → Barista",
    "Signed off on the core menu",
    "3-month review",
  ],
};

const seniorOnboarding: Onboarding = {
  defaultStore: "Nawam Mawatha",
  whatToBring: BRING,
  firstWeek: [
    { day: "Day 1 — Welcome", items: ["Divide's story, values and menu", "Store tour, standards and hygiene", "Meet the founders and your store lead"] },
    { day: "Day 2 — Our recipes", items: ["Divide recipes and our dial-in standard", "Matcha menu and signature drinks", "Knowledge check"] },
    { day: "Day 3 — Running a shift", items: ["Shadow a store lead through a full shift", "Positions, breaks and the 3-minute drink target"] },
    { day: "Day 4 — Store routines", items: ["Opening and closing on your own, store-front photo", "Daily counts, wastage log, cash-up on Square"] },
    { day: "Day 5 — Training others", items: ["How we train and sign off trainees", "Spot-checks and logging progress", "Your roster across Colombo stores"] },
  ],
  checklist: [
    "Offer letter signed",
    "NIC copy received",
    "Bank details received (salary, EPF / ETF)",
    "Uniform and apron issued",
    "Added to the roster and team WhatsApp group",
    "Square POS login (with refunds / voids) created",
    "Knowledge check passed (80%+)",
    "Signed off on Divide recipes and dial-in standard",
    "Ran a supervised shift",
    "3-month review",
  ],
};

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

const arr = (x: unknown): string[] => (Array.isArray(x) ? x : typeof x === "string" && x ? [x] : []);
const quizQs = (r: { profileSections: { questions: Question[] }[] }) => r.profileSections.flatMap((s) => s.questions);

function common(app: Application, lines: ScoreLine[], flags: string[], strengths: string[], s: ScoreSettings, weights: { multiStore: number; shifts: number }) {
  const p = app.profile;

  const ms = p.multi_store === "any" ? weights.multiStore : p.multi_store === "prefer" ? Math.round(weights.multiStore * 0.6) : 0;
  lines.push({ label: "Happy to work at different Colombo stores", points: ms, max: weights.multiStore, note: MULTI_STORE.options!.find((x) => x.value === p.multi_store)?.label });
  if (p.multi_store === "one") flags.push("Only willing to work at one store");
  if (p.commute === "difficult") flags.push("Says commuting to Colombo stores would be difficult");

  const shifts = arr(p.shifts);
  const avail = p.availability === "full" ? 1 : p.availability === "part" ? 0.5 : 0.2;
  const sh = Math.round(weights.shifts * (0.5 * avail + 0.5 * (shifts.length / 4)) * 10) / 10;
  lines.push({
    label: "Availability & shifts",
    points: sh,
    max: weights.shifts,
    note: [AVAILABILITY.options!.find((x) => x.value === p.availability)?.label, shifts.map((x) => SHIFTS.options!.find((y) => y.value === x)?.label).join(", ")].filter(Boolean).join(" · "),
  });
  if (!shifts.includes("weekends")) flags.push("Can't work weekends");
  if (p.availability === "weekends") flags.push("Weekends only");

  if (p.sinhala === "none" && p.english === "basic") flags.push("Limited Sinhala and English");
  if (p.short_stints === "2plus") flags.push("Left two or more jobs within 6 months");

  const n = NOTICE_OPTIONS.find((x) => x.value === app.noticePeriod);
  lines.push({ label: "Can start", points: n?.points ?? 0, max: 5, note: n?.label });

  const sal = scoreSalary(app, s);
  lines.push({ label: "Salary vs budget", points: sal.points, max: 5, note: sal.note });
  if (sal.points === 0) flags.push("Salary expectation well above budget");
  if (p.multi_store === "any" && shifts.length === 4 && p.availability === "full") strengths.push("Fully flexible: any store, any shift");
}

function finish(lines: ScoreLine[], flags: string[], strengths: string[]): ScoreResult {
  const total = Math.min(100, Math.round(lines.reduce((sum, l) => sum + l.points, 0)));
  return { total, lines, flags, strengths, band: total >= 75 ? "strong" : total >= 60 ? "possible" : "weak" };
}

/** For trainees, "I can learn this" is worth almost as much as experience. */
function traineeTaskRatio(groups: TaskGroup[], answers: Record<string, TaskAnswer>) {
  const val: Record<TaskAnswer, number> = { experienced: 1, can_do: 0.8, cannot: 0 };
  let got = 0;
  let max = 0;
  let cannot = 0;
  for (const g of groups)
    for (const t of g.tasks) {
      const a = answers[t.id] ?? "cannot";
      got += t.weight * val[a];
      max += t.weight;
      if (a === "cannot") cannot++;
    }
  return { ratio: max ? got / max : 0, cannot };
}

/* ------------------------------------------------------------------ */
/* Entry-level barista                                                 */
/* ------------------------------------------------------------------ */

const TRAINEE_EXPERIENCE: Question = {
  id: "experience",
  label: "Have you worked in a café, restaurant, hotel or shop before?",
  type: "select",
  required: true,
  options: [
    { value: "none", label: "No — this would be my first job" },
    { value: "other", label: "Yes, in another kind of job" },
    { value: "customer", label: "Yes, serving customers (shop, restaurant, hotel)" },
    { value: "cafe", label: "Yes, in a café / coffee shop" },
  ],
};

function scoreTrainee(app: Application, s: ScoreSettings): ScoreResult {
  const p = app.profile;
  const lines: ScoreLine[] = [];
  const flags: string[] = [];
  const strengths: string[] = [];

  const q = quizScore(quizQs(baristaTrainee), p);
  lines.push({ label: "Divide knowledge check", points: Math.round(q.ratio * 25 * 10) / 10, max: 25, note: `${q.correct}/${q.total} correct` });
  if (q.ratio < 0.5) flags.push("Under half of the knowledge check right — may not have read the Divide guide");
  if (q.ratio >= 0.9) strengths.push("Read up on Divide — near-perfect knowledge check");

  const t = traineeTaskRatio(traineeTasks, app.tasks);
  lines.push({ label: "Willing to learn the work", points: Math.round(t.ratio * 20 * 10) / 10, max: 20 });
  if (t.cannot >= 3) flags.push(`Says they can't do ${t.cannot} of the basic tasks`);

  common(app, lines, flags, strengths, s, { multiStore: 15, shifts: 15 });

  const exp = { none: 2, other: 5, customer: 8, cafe: 10 }[String(p.experience)] ?? 0;
  lines.push({ label: "Work experience", points: exp, max: 10, note: TRAINEE_EXPERIENCE.options!.find((x) => x.value === p.experience)?.label });
  if (p.experience === "cafe") strengths.push("Has café experience");

  const lang = (p.sinhala === "fluent" ? 3 : p.sinhala === "conversational" ? 2 : 0) + (p.english === "confident" ? 2 : p.english === "good" ? 1.5 : 0.5);
  lines.push({ label: "Languages", points: Math.min(5, lang), max: 5 });

  return finish(lines, flags, strengths);
}

export const baristaTrainee: Role = {
  slug: "barista",
  title: "Barista (Entry level)",
  active: true,
  headlineQuestion: "experience",
  salaryPlaceholder: "35,000",
  cvRequired: false,
  allowFirstJob: true,
  team: "Stores",
  location: "Colombo · rotating across our Colombo stores",
  summary: "No experience needed — we'll train you on coffee, matcha and great service at Nawam Mawatha, then you'll work across our Colombo stores.",
  about: [
    "Make coffee and matcha drinks to our recipes, look after guests and keep the store spotless.",
    "No experience needed. You'll do a 5-day training at Nawam Mawatha, then move up our skill ladder: Trainee → Barista → Senior Barista → Store Lead.",
    `You'll be rostered across our Colombo stores (${COLOMBO_STORES.join(", ")}), and your store can change week to week.`,
    "Full-time is about 45 hours a week on a rotating roster, including weekends.",
    "The application takes about 10 minutes and includes a short read about Divide. A CV is optional.",
  ],
  interviewNote: "This first chat is a short video call. If it goes well, we'll invite you for a short practical trial at one of our Colombo stores.",
  primer: traineePrimer,
  onboarding: traineeOnboarding,
  profileSections: [
    {
      title: "Divide knowledge check",
      description: "Based on what you just read. It's fine to choose “Not sure yet” on the coffee questions — we'll teach you.",
      questions: [...BRAND_QUIZ, ...TECH_QUIZ(true)],
    },
    {
      title: "About you",
      questions: [TRAINEE_EXPERIENCE, ...LANG, SHORT_STINTS, FOOD_HYGIENE, TEXT_WHY, TEXT_GOOD, TEXT_BUSY],
    },
    {
      title: "Working at Divide",
      description: "We're open long hours, every day, across several Colombo stores.",
      questions: [MULTI_STORE, STORE_PREF, COMMUTE, AVAILABILITY, SHIFTS],
    },
  ],
  taskGroups: traineeTasks,
  score: scoreTrainee,
};

/* ------------------------------------------------------------------ */
/* Senior barista                                                      */
/* ------------------------------------------------------------------ */

const BARISTA_YEARS = [
  { value: "none", label: "None", points: 0 },
  { value: "lt6m", label: "Less than 6 months", points: 3 },
  { value: "6_12m", label: "6–12 months", points: 8 },
  { value: "1_2y", label: "1–2 years", points: 12 },
  { value: "2plus", label: "More than 2 years", points: 15 },
];

const SPECIALTY: Question = {
  id: "specialty",
  label: "Where have you worked as a barista? Tick all that apply.",
  type: "multi",
  required: true,
  options: [
    { value: "specialty", label: "Specialty coffee café" },
    { value: "chain", label: "Coffee chain" },
    { value: "hotel", label: "Hotel / restaurant" },
    { value: "abroad", label: "Overseas" },
    { value: "none", label: "None of these" },
  ],
};

const LATTE_ART = [
  { value: "none", label: "Not yet", points: 0 },
  { value: "heart", label: "Heart", points: 2 },
  { value: "tulip", label: "Tulip", points: 4 },
  { value: "rosetta", label: "Rosetta / swan and more", points: 5 },
];

function scoreSenior(app: Application, s: ScoreSettings): ScoreResult {
  const p = app.profile;
  const lines: ScoreLine[] = [];
  const flags: string[] = [];
  const strengths: string[] = [];

  const y = BARISTA_YEARS.find((x) => x.value === p.barista_years);
  lines.push({ label: "Barista experience", points: y?.points ?? 0, max: 15, note: y?.label });
  if (["none", "lt6m"].includes(String(p.barista_years))) flags.push("Under 6 months as a barista — consider the entry-level role");
  const spec = arr(p.specialty);
  if (spec.includes("specialty")) strengths.push("Specialty café background");

  const q = quizScore(quizQs(baristaSenior), p);
  lines.push({ label: "Coffee & Divide knowledge check", points: Math.round(q.ratio * 20 * 10) / 10, max: 20, note: `${q.correct}/${q.total} correct` });
  if (q.ratio < 0.6) flags.push("Knowledge check under 60%");
  if (q.ratio >= 0.9) strengths.push("Excellent knowledge check");

  const t = scoreTasks(seniorTasks, app.tasks);
  lines.push({ label: "Senior barista task checklist", points: Math.round(t.ratio * 20 * 10) / 10, max: 20, note: `${t.experienced}/${t.total} done before` });
  if (t.coreCannot >= 2) flags.push(`Can't do ${t.coreCannot} core senior tasks`);

  const lead = (p.trained_others === "yes" ? 5 : 0) + (p.led_shift === "yes" ? 5 : 0);
  lines.push({ label: "Training & leading others", points: lead, max: 10 });
  if (p.trained_others === "no" && p.led_shift === "no") flags.push("Has never trained others or led a shift");
  if (lead === 10) strengths.push("Has trained baristas and led shifts");

  const art = LATTE_ART.find((x) => x.value === p.latte_art);
  lines.push({ label: "Latte art", points: art?.points ?? 0, max: 5, note: art?.label });

  common(app, lines, flags, strengths, s, { multiStore: 10, shifts: 10 });
  if (p.availability !== "full") flags.push("Not looking for full-time");

  return finish(lines, flags, strengths);
}

export const baristaSenior: Role = {
  slug: "senior-barista",
  title: "Senior Barista",
  active: true,
  headlineQuestion: "barista_years",
  salaryPlaceholder: "55,000",
  cvRequired: true,
  allowFirstJob: false,
  team: "Stores",
  location: "Colombo · rotating across our Colombo stores",
  summary: "Craft great coffee and matcha, run shifts and train our new baristas across Divide's Colombo stores.",
  about: [
    "Lead the bar: dial in each morning, keep every cup consistent and keep drinks to about 3 minutes in a rush.",
    "Train and sign off new baristas, spot-check standards and run shifts — opening, closing, counts and cash-up.",
    `You'll work across our Colombo stores (${COLOMBO_STORES.join(", ")}), wherever the roster needs you most.`,
    "Full-time, about 45 hours a week on a rotating roster, including weekends. Strong seniors grow into Store Lead.",
    "The application takes about 15 minutes, including a short read about Divide and a knowledge check. Please have your CV ready.",
  ],
  interviewNote: "This first chat is a short video call. If it goes well, we'll invite you for a practical bar trial at one of our Colombo stores.",
  primer: seniorPrimer,
  onboarding: seniorOnboarding,
  profileSections: [
    {
      title: "Divide & coffee knowledge check",
      description: "The Divide questions are from what you just read; the coffee questions are what every senior barista should know.",
      questions: [...BRAND_QUIZ, ...TECH_QUIZ(false)],
    },
    {
      title: "Your experience",
      questions: [
        { id: "barista_years", label: "How long have you worked as a barista?", type: "select", options: BARISTA_YEARS, required: true },
        SPECIALTY,
        { id: "latte_art", label: "Latte art you can pour consistently", type: "select", options: LATTE_ART, required: true },
        { id: "trained_others", label: "Have you trained other baristas?", type: "yesno", required: true },
        { id: "led_shift", label: "Have you run a shift or opened / closed a store on your own?", type: "yesno", required: true },
        ...LANG,
        SHORT_STINTS,
        FOOD_HYGIENE,
      ],
    },
    {
      title: "How you work",
      questions: [
        TEXT_BUSY,
        TEXT_GOOD,
        { id: "shots_fast", label: "Your shots are running at 15 seconds this morning. What do you do?", type: "textarea", required: true, maxLength: 600 },
        { id: "train_new", label: "How would you train a new barista in their first week?", type: "textarea", required: true, maxLength: 600 },
        { id: "complaint", label: "A guest says their latte is too bitter. What do you do?", type: "textarea", required: true, maxLength: 600 },
        TEXT_WHY,
      ],
    },
    {
      title: "Working at Divide",
      description: "We're open long hours, every day, across several Colombo stores.",
      questions: [MULTI_STORE, STORE_PREF, COMMUTE, AVAILABILITY, SHIFTS],
    },
  ],
  taskGroups: seniorTasks,
  score: scoreSenior,
};
