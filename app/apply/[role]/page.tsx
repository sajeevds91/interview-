import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/PublicHeader";
import { getRole } from "@/lib/roles";
import { NOTICE_OPTIONS, stripAnswers } from "@/lib/roles/types";
import { ApplicationForm } from "./ApplicationForm";

export default async function ApplyPage({ params }: { params: Promise<{ role: string }> }) {
  const role = getRole((await params).role);
  if (!role) notFound();
  if (!role.active) {
    return (
      <>
        <PublicHeader />
        <main className="wrap narrow">
          <div className="card">
            <h1>{role.title}</h1>
            <p>This role is no longer accepting applications. Thank you for your interest.</p>
            <Link className="btn" href="/">See open roles</Link>
          </div>
        </main>
      </>
    );
  }
  const { score, ...rest } = role; // functions can't be sent to the browser
  const clientRole = stripAnswers(rest); // never send quiz answers to the browser
  return (
    <>
      <PublicHeader />
      <main className="wrap narrow">
        <h1>{role.title}</h1>
        <p className="muted small">{role.team} · {role.location}</p>
        <div className="card" style={{ marginBottom: 20 }}>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {role.about.map((a) => <li key={a} style={{ marginBottom: 4 }}>{a}</li>)}
          </ul>
        </div>
        <ApplicationForm role={clientRole} noticeOptions={NOTICE_OPTIONS.map(({ value, label }) => ({ value, label }))} />
      </main>
    </>
  );
}
