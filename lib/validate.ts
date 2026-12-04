import { NOTICE_OPTIONS, ageFrom, type Application, type Role, type TaskAnswer, type WorkHistory } from "./roles/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TASK_VALUES: TaskAnswer[] = ["experienced", "can_do", "cannot"];

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates and normalises a raw submission. Returns field-keyed errors. */
export function validateApplication(role: Role, raw: any): { app?: Application; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = str(raw?.name, 120);
  const email = str(raw?.email, 200).toLowerCase();
  const phone = str(raw?.phone, 40);
  const location = str(raw?.location, 120);
  if (name.length < 2) errors.name = "Please enter your full name";
  if (!EMAIL.test(email)) errors.email = "Please enter a valid email address";
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "Please enter a valid phone number";
  if (!location) errors.location = "Please tell us where you're based";

  const dob = str(raw?.dob, 10);
  const age = /^\d{4}-\d{2}-\d{2}$/.test(dob) ? ageFrom(dob) : undefined;
  if (age === undefined) errors.dob = "Please enter your date of birth";
  else if (age < 16 || age > 75) errors.dob = "Please check your date of birth";

  const money = (v: unknown) => Math.round(Number(String(v ?? "").replace(/[^\d.]/g, "")));
  const month = (v: unknown) => (/^\d{4}-\d{2}$/.test(str(v, 7)) ? str(v, 7) : undefined);
  const w = raw?.work ?? {};
  const firstJob = role.allowFirstJob && (w.firstJob === true || w.firstJob === "yes");
  const work: WorkHistory = {
    firstJob: firstJob || undefined,
    lastEmployer: str(w.lastEmployer, 150),
    lastJobTitle: str(w.lastJobTitle, 120),
    lastFrom: month(w.lastFrom),
    lastTo: month(w.lastTo),
    stillThere: w.stillThere === true || w.stillThere === "yes",
    lastSalary: money(w.lastSalary),
    previousWorkplaces: str(w.previousWorkplaces, 1500) || undefined,
    reasonForLeaving: str(w.reasonForLeaving, 300) || undefined,
  };
  if (work.stillThere) work.lastTo = undefined;
  if (firstJob) Object.assign(work, { lastEmployer: "", lastJobTitle: "", lastFrom: undefined, lastTo: undefined, stillThere: false, lastSalary: 0, reasonForLeaving: undefined });
  else {
  if (work.lastEmployer.length < 2) errors["work.lastEmployer"] = "Please enter your current or last workplace";
  if (work.lastJobTitle.length < 2) errors["work.lastJobTitle"] = "Please enter your job title there";
  if (!work.lastFrom) errors["work.lastFrom"] = "Please enter when you started";
  if (!work.stillThere && !work.lastTo) errors["work.lastTo"] = "Please enter when you left, or tick that you still work there";
  if (!work.lastSalary || work.lastSalary < 1000) errors["work.lastSalary"] = "Please enter the monthly salary you receive(d) there, in LKR";
  }

  if (role.primer && raw?.primerRead !== true) errors.primerRead = "Please read about Divide and tick the box";

  const noticePeriod = str(raw?.noticePeriod, 20);
  if (!NOTICE_OPTIONS.some((o) => o.value === noticePeriod)) errors.noticePeriod = "Please choose your notice period";
  const salaryExpectation = Math.round(Number(String(raw?.salaryExpectation ?? "").replace(/[^\d.]/g, "")));
  if (!salaryExpectation || salaryExpectation < 1000) errors.salaryExpectation = "Please enter your expected monthly salary in LKR";

  const profile: Record<string, string | string[]> = {};
  for (const section of role.profileSections) {
    for (const q of section.questions) {
      const v = raw?.profile?.[q.id];
      if (q.type === "multi" || q.type === "quizmulti") {
        const allowed = new Set(q.options?.map((o) => o.value));
        const list = Array.isArray(v) ? v.filter((x) => allowed.has(x)) : [];
        if (q.required && !list.length) errors[`profile.${q.id}`] = "Please choose at least one";
        profile[q.id] = list;
      } else if (q.type === "select" || q.type === "yesno" || q.type === "quiz") {
        const allowed = q.type === "yesno" ? ["yes", "no"] : q.options!.map((o) => o.value);
        const s = str(v, 50);
        if (s && !allowed.includes(s)) errors[`profile.${q.id}`] = "Invalid choice";
        else if (q.required && !s) errors[`profile.${q.id}`] = "Please choose an option";
        if (s) profile[q.id] = s;
      } else {
        const s = str(v, q.maxLength ?? 500);
        if (q.required && s.length < 3) errors[`profile.${q.id}`] = "Please answer this question";
        if (s) profile[q.id] = s;
      }
    }
  }

  const tasks: Record<string, TaskAnswer> = {};
  for (const g of role.taskGroups) {
    for (const t of g.tasks) {
      const v = raw?.tasks?.[t.id];
      if (!TASK_VALUES.includes(v)) errors[`tasks.${t.id}`] = "Please pick one";
      else tasks[t.id] = v;
    }
  }

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    app: {
      name,
      email,
      phone,
      location,
      dob,
      work,
      linkedin: str(raw?.linkedin, 300) || undefined,
      cvLink: str(raw?.cvLink, 500) || undefined,
      noticePeriod,
      earliestStart: str(raw?.earliestStart, 20) || undefined,
      salaryExpectation,
      salaryNegotiable: raw?.salaryNegotiable === true || raw?.salaryNegotiable === "yes",
      profile,
      tasks,
    },
  };
}
