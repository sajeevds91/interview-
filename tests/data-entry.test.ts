import { test } from "node:test";
import assert from "node:assert/strict";
import { checkCv } from "../lib/cv";
import { accountant } from "../lib/roles/accountant";
import { dataEntry } from "../lib/roles/data-entry";
import { OPEN_ROLES } from "../lib/roles";
import type { Application, TaskAnswer } from "../lib/roles/types";
import { validateApplication } from "../lib/validate";

const allTasks = (v: TaskAnswer) => Object.fromEntries(dataEntry.taskGroups.flatMap((g) => g.tasks.map((t) => [t.id, v])));
const settings = { salaryBudgetMin: 150000, salaryBudgetMax: 250000 }; // accountant budget must not affect this role

const ideal: Application = {
  name: "Kasuni Silva",
  email: "kasuni@example.com",
  phone: "0771234567",
  location: "Maharagama",
  noticePeriod: "2w",
  salaryExpectation: 35000,
  salaryNegotiable: true,
  cvFile: { id: "x", name: "cv.pdf", type: "application/pdf", size: 1000 },
  profile: {
    dob: "2001-05-14",
    education: "aat_progress",
    years: "1_2",
    last_workplace: "ABC Distributors",
    last_job_title: "Accounts Assistant",
    last_period: "Jan 2024 – Nov 2026",
    last_salary: "32000",
    short_stints: "0",
    excel: "advanced",
    software: ["excel", "qbo", "pos"],
    typing: "fast",
    accuracy_check: "always",
    sinhala: "fluent",
    english: "good",
    recon_explain: "Check card fees, refunds and timing.",
  },
  tasks: allTasks("experienced"),
};

test("accountant is closed, data entry is open", () => {
  assert.equal(accountant.open, false);
  assert.deepEqual(OPEN_ROLES.map((r) => r.slug), ["data-entry"]);
  assert.equal(dataEntry.salaryHint, "35,000");
});

test("ideal data entry candidate scores strong with no flags", () => {
  const r = dataEntry.score(ideal, settings);
  assert.equal(r.band, "strong");
  assert.ok(r.total >= 95, `total ${r.total}`);
  assert.deepEqual(r.flags, []);
});

test("salary is judged against the data entry pay, and high last salary is flagged", () => {
  const r = dataEntry.score({ ...ideal, salaryExpectation: 80000, profile: { ...ideal.profile, last_salary: "90000" } }, settings);
  assert.ok(r.flags.some((f) => f.includes("above budget")));
  assert.ok(r.flags.some((f) => f.includes("Last salary")));
});

test("validation requires DOB, past workplace and last salary", () => {
  const { dob, last_workplace, last_salary, ...rest } = ideal.profile;
  const bad = validateApplication(dataEntry, { ...ideal, profile: rest });
  for (const k of ["profile.dob", "profile.last_workplace", "profile.last_salary"]) assert.ok(bad.errors[k], k);
  const ok = validateApplication(dataEntry, { ...ideal, profile: { ...ideal.profile, last_salary: "32,000" } });
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.app!.profile.last_salary, "32000");
  assert.ok(validateApplication(dataEntry, { ...ideal, profile: { ...ideal.profile, dob: "2020-01-01" } }).errors["profile.dob"]);
});

test("CV upload checks", () => {
  assert.ok(checkCv(undefined).error);
  assert.ok(checkCv({ name: "a.exe", type: "application/x-msdownload", data: "QUJD" }).error);
  assert.ok(checkCv({ name: "big.pdf", type: "application/pdf", data: Buffer.alloc(4 * 1024 * 1024).toString("base64") }).error);
  const ok = checkCv({ name: "my cv.pdf", type: "application/pdf", data: Buffer.from("%PDF-1.4").toString("base64") });
  assert.equal(ok.error, undefined);
  assert.equal(ok.cv!.name, "my cv.pdf");
});
