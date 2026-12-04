import type { Metadata } from "next";
import { PublicHeader } from "@/components/PublicHeader";
import { findByWelcomeToken, fmtStart } from "@/lib/candidates";
import { getRole } from "@/lib/roles";
import { NewStarterForm } from "./NewStarterForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Welcome to Divide", robots: { index: false, follow: false } };

export default async function WelcomePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await findByWelcomeToken(token);
  if (!c?.onboarding) {
    return (
      <>
        <PublicHeader />
        <main className="wrap narrow"><div className="card"><h2>This link is no longer active</h2><p className="muted">If you think this is a mistake, please reply to the email you received.</p></div></main>
      </>
    );
  }
  const role = getRole(c.role)!;
  const o = c.onboarding;
  const ob = role.onboarding;
  const store = o.store || ob?.defaultStore;
  const start = fmtStart(o);

  return (
    <>
      <PublicHeader />
      <main className="wrap narrow stack">
        <div>
          <h1>Welcome to Divide, {c.app.name.split(" ")[0]}!</h1>
          <p className="muted">We&apos;re glad you&apos;re joining us as a {role.title}. Here&apos;s everything you need before your first day.</p>
        </div>

        <div className="card">
          <h2>Your first day</h2>
          <dl className="kv">
            <dt>When</dt><dd>{start || "We'll confirm the date with you shortly"}</dd>
            {store && <><dt>Where</dt><dd>Divide {store}</dd></>}
            <dt>After training</dt><dd>You&apos;ll be rostered across our stores — your roster tells you where you&apos;re working each week.</dd>
          </dl>
        </div>

        <div className="card">
          <h2>1. Send us your details</h2>
          <p className="muted small">So we can set up your salary, EPF / ETF and roster before you start.</p>
          <NewStarterForm token={token} already={Boolean(o.submittedAt)} />
        </div>

        {ob && (
          <div className="card">
            <h2>2. What to bring</h2>
            <ul>{ob.whatToBring.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        )}

        {ob && (
          <div className="card stack">
            <h2 style={{ margin: 0 }}>3. Your first week</h2>
            {ob.firstWeek.map((d) => (
              <div key={d.day} className="primer-block">
                <h3>{d.day}</h3>
                <ul>{d.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        )}

        {role.primer && (
          <div className="card stack">
            <h2 style={{ margin: 0 }}>4. A refresher on Divide</h2>
            {role.primer.blocks.map((b) => (
              <div key={b.heading} className="primer-block">
                <h3>{b.heading}</h3>
                {b.text && <p>{b.text}</p>}
                {b.bullets && <ul>{b.bullets.map((x) => <li key={x}>{x}</li>)}</ul>}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
