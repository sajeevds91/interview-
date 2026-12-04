"use server";

import crypto from "node:crypto";
import { createCandidate } from "@/lib/candidates";
import { db } from "@/lib/db";
import { checkCv } from "@/lib/files";
import { getRole } from "@/lib/roles";
import { validateApplication } from "@/lib/validate";

export async function submitApplication(roleSlug: string, formData: FormData) {
  const role = getRole(roleSlug);
  if (!role?.active) return { ok: false as const, errors: { form: "This role is no longer open." } };

  let raw: any;
  try {
    raw = JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return { ok: false as const, errors: { form: "Something went wrong. Please try again." } };
  }
  // Honeypot: real people never fill this hidden field.
  if (raw?.website) return { ok: true as const };

  const { app, errors } = validateApplication(role, raw);
  const file = formData.get("cv");
  const hasFile = file instanceof File && file.size > 0;
  const bytes = hasFile ? new Uint8Array(await file.arrayBuffer()) : new Uint8Array();
  const cvCheck = hasFile || role.cvRequired ? checkCv(hasFile ? file.name : "", bytes) : null;
  if (cvCheck && "error" in cvCheck) errors.cv = cvCheck.error;
  if (!app || (cvCheck && "error" in cvCheck)) return { ok: false as const, errors };

  try {
    if (cvCheck && hasFile) {
      const id = crypto.randomUUID();
      const name = file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
      await db.putFile(id, { name, type: cvCheck.mime, size: bytes.length }, Buffer.from(bytes));
      app.cv = { id, name, type: cvCheck.mime, size: bytes.length };
    }
    await createCandidate(role.slug, app);
  } catch (e) {
    console.error(e);
    return { ok: false as const, errors: { form: "Something went wrong saving your application. Please try again." } };
  }
  return { ok: true as const };
}
