# Divide Careers

Candidates apply online, get an automatic score against what Divide needs, and the people you select book their own online interview.

## How it works

**Open roles:** Data Entry Operator (`/apply/data-entry`). The Accountant role is closed: its form shows a "no longer accepting applications" page, and its candidates stay in the dashboard. To reopen it, set `active: true` in `lib/roles/accountant.ts`.

**For candidates**, every form has these steps:
1. **About you**: name, email, phone, where they're based, date of birth and a **required CV upload** (PDF, Word, JPG or PNG, up to 5 MB).
2. **Work history**: current or last workplace, job title, dates, the monthly salary received there, reason for leaving and other previous workplaces.
3. **Role questions**: short multiple-choice questions plus one short written answer.
4. **The work at Divide**: every task for the role, each marked *Done it*, *Can do* or *Can't*.
5. **Availability & salary**: notice period (or immediate start) and expected monthly salary.

CVs are stored in the database and can only be opened by a signed-in admin, from the candidate's page.

**For you** (`/admin`):
- Every candidate is scored out of 100 and sorted by fit: **Strong** (75+), **Possible** (60–74) or **Weak**.
- The screen lists red flags and strengths, plus a line-by-line breakdown of the score.
- You can add your own 1–5 rating, notes and a status.
- **Select & invite to interview** emails the candidate a booking link. They choose from your open times. Both of you then get a confirmation with a calendar invite (.ics) and a video-call link. Free Jitsi rooms are created automatically, or you can set your own Google Meet or Zoom link.
- **Optional auto-invite**: new applicants who score above a threshold you set and have no red flags get the booking link straight away.
- You can send rejection emails and cancel or rebook interviews.

### Scoring: Data Entry Operator
| Area | Points |
|---|---|
| Divide task checklist (data entry and reconciliation; core tasks weighted ×3) | 35 |
| Data entry / accounts experience | 15 |
| Education (AAT, degree/HND, A/L Commerce…) | 10 |
| Excel / Google Sheets | 8 |
| Typing speed | 7 |
| Industry (F&B best) | 5 |
| Software used | 5 |
| Sinhala, English, outlet visits | 5 |
| Availability | 5 |
| Salary vs the role's budget (Settings) | 5 |

Red flags: no experience, only basic Excel, typing under 30 wpm, can't do 3 or more core tasks, unwilling to visit outlets, no Sinhala, basic English, several moves under a year, salary well above budget, or asking more than 60% above last salary.

### Barista roles (Entry level `/apply/barista`, Senior `/apply/senior-barista`)

- **Get to know Divide** step: values, coffees, matcha, prices, guest service, daily standards and the multi-store roster. Candidates must tick that they've read it and are happy to work at different Colombo stores.
- **Knowledge check** from the Divide Barista Exam, auto-marked (answers never reach the browser). Trainees may answer "Not sure yet" on coffee questions.
- Questions from past interviews: busy hours, what makes a good barista, why Divide; seniors also answer dial-in, training and complaint scenarios.
- Multi-store, commute, full/part-time and shift (opening, closing, weekends, poya) questions — unwillingness to rotate stores or work weekends is a red flag.
- Entry level: CV optional and "this would be my first job" allowed. Senior: CV and work history required.
- Scoring — Trainee: knowledge 25, willingness on tasks 20, multi-store 15, shifts 15, experience 10, languages 5, start 5, salary 5. Senior: experience 15, knowledge 20, tasks 20, training/leading 10, latte art 5, multi-store 10, shifts 10, start 5, salary 5.

### Onboarding

When a candidate is at **Offer** or **Hired**, their page shows an Onboarding card: start date/time, first-day store, a tick-list (offer letter, NIC, bank, uniform, roster, POS login, knowledge check 80%+, 3-month review). **Send welcome pack** emails the new starter a link to `/welcome/<token>` with their first day, what to bring, the first-week training plan, a Divide refresher, and a form for NIC, address, emergency contact, bank details and T-shirt size (visible to admins only).

### Scoring: Accountant (closed)
| Area | Points |
|---|---|
| Divide task checklist (core tasks weighted ×3, *Can do* = half credit) | 30 |
| Hands-on experience (3–5 yrs best) | 13 |
| Qualification (part-qualified CA/CIMA best; AAT finalist boosted with experience) | 12 |
| Multi-company month-end close incl. inter-company | 10 |
| Industry (F&B best, then retail / multi-outlet / SME firm / franchise) | 10 |
| Close-date discipline | 5 |
| Systems: cloud package, chart of accounts set-up, Excel | 5 |
| Sinhala, written English, outlet visits | 5 |
| Availability | 5 |
| Salary vs budget (set in Settings) | 5 |
| Nice-to-haves | bonus up to +5 |

Red flags come from the role brief: fully qualified, under 3 years' experience, vague or late close dates, mostly data entry, desktop-only software, wants to supervise, leads with tax planning, several moves under a year, no outlet visits, salary well above budget, and can't do 3 or more core tasks.

To change tasks, questions or weights, edit `lib/roles/accountant.ts`. To add another role, copy that file and register it in `lib/roles/index.ts`. It then gets its own form at `/apply/<slug>`.

## Run locally
```bash
npm install
```
```bash
cp .env.example .env.local
```
Set `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local`, then:
```bash
npm run dev
```
Open http://localhost:3000/apply/accountant to apply, and http://localhost:3000/admin to review.

Without a database URL, data is saved to `data/db.json`.

## Email
Fill in the `SMTP_*` and `MAIL_FROM` variables. For Gmail or Google Workspace, use `smtp.gmail.com`, port `465` and an [App Password](https://myaccount.google.com/apppasswords). Until SMTP is set up, emails are **logged on each candidate's page instead of sent**, so you can test the whole flow safely.

## Deploy (e.g. Vercel)
1. Import the repo.
2. Add a Postgres database (e.g. Neon) and set `DATABASE_URL`. The table is created automatically.
3. Set `ADMIN_PASSWORD`, `SESSION_SECRET`, `BASE_URL` (your public URL), the SMTP variables and `ADMIN_NOTIFY_EMAIL`.

## Checks
```bash
npm test
```
```bash
npm run typecheck
```
```bash
npm run build
```
