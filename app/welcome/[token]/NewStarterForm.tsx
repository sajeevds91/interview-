"use client";

import { useState, useTransition } from "react";
import { newStarterAction } from "./actions";

const FIELDS: { k: string; label: string; placeholder?: string; half?: boolean; inputMode?: "numeric" | "tel" }[] = [
  { k: "nic", label: "NIC number", placeholder: "e.g. 199012345678", half: true },
  { k: "address", label: "Home address" },
  { k: "emergencyName", label: "Emergency contact — name", half: true },
  { k: "emergencyRelation", label: "Relationship", placeholder: "e.g. Mother", half: true },
  { k: "emergencyPhone", label: "Emergency contact — phone", placeholder: "07X XXX XXXX", half: true, inputMode: "tel" },
  { k: "bankName", label: "Bank (for salary)", placeholder: "e.g. Commercial Bank", half: true },
  { k: "bankBranch", label: "Branch", half: true },
  { k: "accountName", label: "Name on the account", half: true },
  { k: "accountNumber", label: "Account number", half: true, inputMode: "numeric" },
];

export function NewStarterForm({ token, already }: { token: string; already: boolean }) {
  const [v, setV] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (done) return <div className="notice ok">Thank you — we&apos;ve got your details. See you on your first day!</div>;

  const set = (k: string, val: string) => {
    setV((p) => ({ ...p, [k]: val }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await newStarterAction(token, v);
          if (r.ok) setDone(true);
          else setErrors(r.errors);
        });
      }}
    >
      {already && <div className="notice ok">We already have your details. Only fill this in again if something has changed.</div>}
      <div className="grid2">
        {FIELDS.map((f) => (
          <label key={f.k} className={`field ${errors[f.k] ? "has-err" : ""}`} style={f.half ? undefined : { gridColumn: "1 / -1" }}>
            <span className="lbl">{f.label}</span>
            <input value={v[f.k] ?? ""} placeholder={f.placeholder} inputMode={f.inputMode} onChange={(e) => set(f.k, e.target.value)} />
            {errors[f.k] && <div className="err">{errors[f.k]}</div>}
          </label>
        ))}
        <label className={`field ${errors.tshirt ? "has-err" : ""}`}>
          <span className="lbl">Uniform T-shirt size</span>
          <select value={v.tshirt ?? ""} onChange={(e) => set("tshirt", e.target.value)}>
            <option value="">Choose…</option>
            {["XS", "S", "M", "L", "XL", "XXL"].map((s) => <option key={s}>{s}</option>)}
          </select>
          {errors.tshirt && <div className="err">{errors.tshirt}</div>}
        </label>
      </div>
      <label className="field">
        <span className="lbl">Anything we should know for your safety at work? (optional)</span>
        <span className="help">e.g. allergies (milk, nuts) or a medical condition. Only the managers see this.</span>
        <textarea value={v.health ?? ""} maxLength={500} onChange={(e) => set("health", e.target.value)} />
      </label>
      {errors.form && <div className="notice">{errors.form}</div>}
      <p className="tiny">Your details are only used for your employment at Divide (salary, EPF / ETF and emergencies) and are visible only to the managers.</p>
      <button className="btn primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send my details"}</button>
    </form>
  );
}
