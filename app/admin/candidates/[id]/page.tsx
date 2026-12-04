import Link from "next/link";
import { notFound } from "next/navigation";
import { Score, StatusBadge, lkr } from "@/components/ui";
import { getCandidate, STATUSES } from "@/lib/candidates";
import { emailsFor } from "@/lib/email";
import { getRole } from "@/lib/roles";
import { TASK_ANSWERS, ageFrom, noticeLabel, type Question } from "@/lib/roles/types";
import { getSettings } from "@/lib/settings";
import { fmtDateTime } from "@/lib/time";
import { cancelInterviewAction, deleteAction, inviteAction, rejectAction, saveOnboardingAction, saveReviewAction, sendWelcomeAction } from "./actions";
import { StatusSelect } from "./StatusSelect";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { fmtStart } from "@/lib/candidates";
import { ALL_STORES } from "@/lib/stores";

const GENERIC_CHECKLIST = ["Offer letter signed", "NIC copy received", "Bank details received (salary, EPF / ETF)", "Added to payroll", "System access set up", "3-month review"];

function answerLabel(q: Question, v: string | string[] | undefined) {
  if (v === undefined || (Array.isArray(v) && !v.length)) return "—";
  if (q.type === "quiz" || q.type === "quizmulti") {
    const right = Array.isArray(q.answer) ? q.answer : [q.answer];
    const given = Array.isArray(v) ? v : [v];
    const ok = given.length === right.length && right.every((r) => given.includes(r!));
    const lbl = (x: string) => q.options?.find((o) => o.value === x)?.label ?? x;
    return (
      <>
        <span className={ok ? "quiz-ok" : "quiz-bad"}>{ok ? "✓" : "✗"}</span> {given.map(lbl).join(", ")}
        {!ok && <span className="tiny"> · correct: {right.map((r) => lbl(r!)).join(", ")}</span>}
      </>
    );
  }
  if (q.type === "yesno") return v === "yes" ? "Yes" : "No";
  const list = Array.isArray(v) ? v : [v];
  return list.map((x) => q.options?.find((o) => o.value === x)?.label ?? x).join(", ");
}

function fmtMonth(m?: string) {
  if (!m) return "—";
  const [y, mo] = m.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

const BAND_TEXT = { strong: "Strong fit", possible: "Possible fit", weak: "Weak fit" };

export default async function CandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getCandidate(id);
  if (!c) notFound();
  const role = getRole(c.role)!;
  const [emails, settings] = await Promise.all([emailsFor(c.id), getSettings()]);
  const a = c.app;
  const closed = ["rejected", "hired"].includes(c.status);

  return (
    <>
      <div className="row" style={{ marginBottom: 16 }}>
        <Link href="/admin" className="small">← All candidates</Link>
      </div>
      <div className="row" style={{ marginBottom: 18, alignItems: "flex-start" }}>
        <Score s={c.score} big />
        <div>
          <h1 style={{ marginBottom: 4 }}>{a.name}</h1>
          <div className="row small muted" style={{ gap: 8 }}>
            <span>{role.title}</span>·<span>{BAND_TEXT[c.score.band]}</span>·<StatusBadge status={c.status} />
            <span>· Applied {fmtDateTime(c.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="layout-2">
        <div className="stack" style={{ minWidth: 0 }}>
          <div className="card">
            <h2>Contact</h2>
            <dl className="kv">
              <dt>Email</dt><dd><a href={`mailto:${a.email}`}>{a.email}</a></dd>
              <dt>Phone</dt><dd><a href={`tel:${a.phone.replace(/\s/g, "")}`}>{a.phone}</a> · <a href={`https://wa.me/${a.phone.replace(/\D/g, "").replace(/^0/, "94")}`} target="_blank" rel="noreferrer">WhatsApp</a></dd>
              <dt>Based in</dt><dd>{a.location}</dd>
              {a.dob && <><dt>Date of birth</dt><dd>{new Date(a.dob + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} · age {ageFrom(a.dob)}</dd></>}
              {a.cv && <><dt>CV</dt><dd><a href={`/admin/cv/${a.cv.id}`} target="_blank" rel="noreferrer">{a.cv.name} ↗</a> <span className="tiny">({Math.max(1, Math.round(a.cv.size / 1024))} KB)</span></dd></>}
              {a.linkedin && <><dt>LinkedIn</dt><dd><a href={a.linkedin} target="_blank" rel="noreferrer">{a.linkedin}</a></dd></>}
              {a.cvLink && <><dt>CV link</dt><dd><a href={a.cvLink} target="_blank" rel="noreferrer">Open CV ↗</a></dd></>}
              <dt>Notice period</dt><dd>{noticeLabel(a.noticePeriod)}{a.earliestStart ? ` · earliest ${a.earliestStart}` : ""}</dd>
              <dt>Salary expectation</dt><dd>{lkr(a.salaryExpectation)} / month{a.salaryNegotiable ? " · negotiable" : ""}</dd>
            </dl>
          </div>

          {a.work?.firstJob && (
            <div className="card">
              <h2>Work history</h2>
              <p className="small" style={{ margin: 0 }}>This would be their first job.</p>
            </div>
          )}

          {a.work && !a.work.firstJob && (
            <div className="card">
              <h2>Work history</h2>
              <dl className="kv">
                <dt>{a.work.stillThere ? "Current workplace" : "Last workplace"}</dt><dd><b>{a.work.lastEmployer}</b></dd>
                <dt>Job title</dt><dd>{a.work.lastJobTitle}</dd>
                <dt>Period</dt><dd>{fmtMonth(a.work.lastFrom)} – {a.work.stillThere ? "present" : fmtMonth(a.work.lastTo)}</dd>
                <dt>Salary there</dt>
                <dd>
                  {lkr(a.work.lastSalary)} / month
                  {a.work.lastSalary > 0 && (
                    <span className="tiny"> · asking {a.salaryExpectation >= a.work.lastSalary ? "+" : ""}{Math.round((a.salaryExpectation / a.work.lastSalary - 1) * 100)}%</span>
                  )}
                </dd>
                {a.work.reasonForLeaving && <><dt>Reason for leaving</dt><dd>{a.work.reasonForLeaving}</dd></>}
                {a.work.previousWorkplaces && <><dt>Previous workplaces</dt><dd style={{ whiteSpace: "pre-wrap" }}>{a.work.previousWorkplaces}</dd></>}
              </dl>
            </div>
          )}

          <div className="card">
            <h2>Rating breakdown</h2>
            {(c.score.flags.length > 0 || c.score.strengths.length > 0) && (
              <div className="grid2" style={{ marginBottom: 16 }}>
                <div>
                  <h3>Red flags</h3>
                  {c.score.flags.length ? c.score.flags.map((f) => <div className="flag" key={f}>{f}</div>) : <div className="small muted">None</div>}
                </div>
                <div>
                  <h3>Strengths</h3>
                  {c.score.strengths.length ? c.score.strengths.map((f) => <div className="flag plus" key={f}>{f}</div>) : <div className="small muted">—</div>}
                </div>
              </div>
            )}
            <div className="stack" style={{ gap: 10 }}>
              {c.score.lines.map((l) => (
                <div key={l.label}>
                  <div className="row small" style={{ gap: 8 }}>
                    <b>{l.label}</b>
                    <span className="muted">{l.note}</span>
                    <span className="spacer" />
                    <span className="num">{l.max ? `${Math.round(l.points * 10) / 10} / ${l.max}` : `+${l.points}`}</span>
                  </div>
                  {l.max > 0 && <div className="bar" style={{ marginTop: 4 }}><i style={{ width: `${(l.points / l.max) * 100}%` }} /></div>}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>Application answers</h2>
            {role.profileSections.map((s) => (
              <div key={s.title} style={{ marginBottom: 14 }}>
                <h3 className="muted" style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".05em" }}>{s.title}</h3>
                <dl className="kv">
                  {s.questions.map((q) => (
                    <div key={q.id} style={{ display: "contents" }}>
                      <dt>{q.label}</dt>
                      <dd style={{ whiteSpace: "pre-wrap" }}>{answerLabel(q, a.profile[q.id])}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>

          <div className="card">
            <h2>Divide task checklist</h2>
            <div className="legend">
              {TASK_ANSWERS.map((t) => (
                <span key={t.value}>
                  <span className={`badge ${t.value === "experienced" ? "good" : t.value === "can_do" ? "warn" : "bad"}`}>{t.short}</span>{" "}
                  {Object.values(a.tasks).filter((v) => v === t.value).length}
                </span>
              ))}
            </div>
            {role.taskGroups.map((g) => (
              <div className="task-group" key={g.id}>
                <h3>{g.title}</h3>
                {g.tasks.map((t) => {
                  const v = a.tasks[t.id];
                  const ans = TASK_ANSWERS.find((x) => x.value === v);
                  return (
                    <div className="task-row" key={t.id}>
                      <div className="t small">{t.label}{t.weight === 3 && <span className="tiny"> · core</span>}</div>
                      <span className={`badge ${v === "experienced" ? "good" : v === "can_do" ? "warn" : "bad"}`}>{ans?.short ?? "—"}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className="card stack">
            <h2 style={{ margin: 0 }}>Next step</h2>
            {c.interview && c.status === "scheduled" ? (
              <>
                <div className="notice ok">Interview booked for <b>{fmtDateTime(c.interview.start)}</b></div>
                <a className="btn primary" href={c.interview.meetingUrl} target="_blank" rel="noreferrer">Join video call ↗</a>
                <form action={cancelInterviewAction.bind(null, c.id)}>
                  <button className="btn sm" type="submit">Cancel &amp; ask to rebook</button>
                </form>
              </>
            ) : c.status === "invited" ? (
              <>
                <div className="notice">Booking link sent {c.invitedAt ? fmtDateTime(c.invitedAt) : ""}. Waiting for the candidate to pick a time.</div>
                <form action={inviteAction.bind(null, c.id)}><button className="btn sm" type="submit">Resend invitation</button></form>
              </>
            ) : !closed ? (
              <>
                <p className="small muted" style={{ margin: 0 }}>
                  Selecting emails {a.name.split(" ")[0]} a link to book a {settings.durationMinutes}-minute online interview from your available times. They get a calendar invite and video link automatically.
                </p>
                <form action={inviteAction.bind(null, c.id)}>
                  <button className="btn primary" type="submit" style={{ width: "100%" }}>Select &amp; invite to interview</button>
                </form>
              </>
            ) : null}
            {c.schedulingToken && !closed && (
              <div className="tiny">Booking link: <code style={{ wordBreak: "break-all" }}>{(process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "")}/schedule/{c.schedulingToken}</code></div>
            )}
            {c.status !== "rejected" && (
              <details>
                <summary className="small">Not progressing</summary>
                <form action={rejectAction.bind(null, c.id)} className="stack" style={{ marginTop: 10 }}>
                  <label className="row small"><input type="checkbox" name="notify" defaultChecked={settings.sendRejectionEmails} /> Send a polite rejection email</label>
                  <button className="btn danger sm" type="submit">Mark as not progressing</button>
                </form>
              </details>
            )}
          </div>

          {(["offer", "hired"].includes(c.status) || c.onboarding) && (() => {
            const o = c.onboarding;
            const checklist = role.onboarding?.checklist ?? GENERIC_CHECKLIST;
            const done = o?.done ?? [];
            const d = o?.details;
            const base = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
            return (
              <div className="card stack">
                <h2 style={{ margin: 0 }}>Onboarding</h2>
                <form action={saveOnboardingAction.bind(null, c.id)} className="stack">
                  <div className="grid2">
                    <label className="field"><span className="lbl">Start date</span><input type="date" name="startDate" defaultValue={o?.startDate} /></label>
                    <label className="field"><span className="lbl">Start time</span><input type="time" name="startTime" defaultValue={o?.startTime ?? "08:00"} /></label>
                  </div>
                  <label className="field">
                    <span className="lbl">First-day store</span>
                    <select name="store" defaultValue={o?.store ?? role.onboarding?.defaultStore ?? ""}>
                      <option value="">—</option>
                      {ALL_STORES.map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </label>
                  <div className="checklist">
                    <div className="tiny">{done.filter((x) => checklist.includes(x)).length} of {checklist.length} done</div>
                    {checklist.map((item) => (
                      <label key={item}><input type="checkbox" name="done" value={item} defaultChecked={done.includes(item)} /> {item}</label>
                    ))}
                  </div>
                  <button className="btn" type="submit">Save onboarding</button>
                </form>
                <form action={sendWelcomeAction.bind(null, c.id)}>
                  <ConfirmSubmit className="btn primary" message={`Email ${a.name.split(" ")[0]} their welcome pack${o?.startDate ? ` (starting ${fmtStart(o)})` : ""}? Save any date / store changes first. This also marks them as hired.`}>
                    {o?.sentAt ? "Resend welcome pack" : "Send welcome pack"}
                  </ConfirmSubmit>
                </form>
                <div className="tiny">
                  The welcome pack emails their first day, what to bring, the first-week plan and a link to send their NIC, bank and emergency contact details.
                  {o?.sentAt && <> Sent {fmtDateTime(o.sentAt)}.</>}
                </div>
                {o?.token && <div className="tiny">Welcome page: <code style={{ wordBreak: "break-all" }}>{base}/welcome/{o.token}</code></div>}
                {d ? (
                  <details>
                    <summary className="small">New starter details <span className="tiny">· received {o?.submittedAt ? fmtDateTime(o.submittedAt) : ""}</span></summary>
                    <dl className="kv small" style={{ marginTop: 8 }}>
                      <dt>NIC</dt><dd>{d.nic}</dd>
                      <dt>Address</dt><dd>{d.address}</dd>
                      <dt>Emergency</dt><dd>{d.emergencyName} ({d.emergencyRelation}) · {d.emergencyPhone}</dd>
                      <dt>Bank</dt><dd>{d.bankName}, {d.bankBranch}</dd>
                      <dt>Account</dt><dd>{d.accountName} · {d.accountNumber}</dd>
                      <dt>T-shirt</dt><dd>{d.tshirt}</dd>
                      {d.health && <><dt>Health</dt><dd>{d.health}</dd></>}
                    </dl>
                  </details>
                ) : o?.sentAt ? <div className="notice">Waiting for their NIC / bank / emergency details.</div> : null}
              </div>
            );
          })()}

          <form className="card stack" action={saveReviewAction.bind(null, c.id)}>
            <h2 style={{ margin: 0 }}>Your review</h2>
            <label className="field">
              <span className="lbl">Status</span>
              <StatusSelect defaultValue={c.status} options={STATUSES} />
            </label>
            <label className="field">
              <span className="lbl">Your rating (after CV / interview)</span>
              <select name="rating" defaultValue={c.manualRating ?? ""}>
                <option value="">Not rated</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} {n}/5</option>)}
              </select>
            </label>
            <label className="field">
              <span className="lbl">Notes</span>
              <textarea name="notes" defaultValue={c.notes} placeholder="Interview notes, references, follow-ups…" />
            </label>
            <button className="btn" type="submit">Save</button>
          </form>

          <div className="card">
            <h3>Emails</h3>
            {emails.length === 0 && <div className="small muted">None yet</div>}
            {emails.map((e) => (
              <details key={e.id} style={{ padding: "6px 0", borderTop: "1px solid var(--line)" }}>
                <summary className="small" style={{ fontWeight: 500 }}>
                  <span className={`badge ${e.status === "sent" ? "good" : e.status === "failed" ? "bad" : "warn"}`}>{e.status === "not_sent" ? "logged" : e.status}</span>{" "}
                  {e.subject}
                </summary>
                <div className="tiny" style={{ margin: "6px 0" }}>To {e.to} · {fmtDateTime(e.at)}{e.error ? ` · ${e.error}` : ""}</div>
                <pre className="small" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", background: "var(--surface-2)", padding: 10, borderRadius: 8, margin: 0 }}>{e.text}</pre>
              </details>
            ))}
          </div>

          <div className="card">
            <h3>History</h3>
            <ul className="timeline">
              {[...c.history].reverse().map((h, i) => (
                <li key={i}><span className="tiny">{fmtDateTime(h.at)}</span><br />{h.text}</li>
              ))}
            </ul>
          </div>

          <form action={deleteAction.bind(null, c.id)}>
            <ConfirmSubmit className="btn danger sm" message="Delete this candidate and their application? This cannot be undone.">Delete candidate permanently</ConfirmSubmit>
          </form>
        </div>
      </div>
    </>
  );
}
