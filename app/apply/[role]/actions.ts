"use server";

import crypto from "node:crypto";
import { createCandidate } from "@/lib/candidates";
import { checkCv } from "@/lib/cv";
import { db } from "@/lib/db";
import { getRole } from "@/lib/roles";
import { validateApplication } from "@/lib/validate";

export async function submitApplication(roleSlug: string, raw: unknown) {
  const role = getRole(roleSlug);
  if (!role || role.open === false) return { ok: false as const, errors: { form: "This role is no longer open." } };
  // Honeypot: real people never fill this hidden field.
  if ((raw as any)?.website) return { ok: true as const };
  const { app, errors } = validateApplication(role, raw);

  const cvRaw = (raw as any)?.cvFile;
  let cvCheck: ReturnType<typeof checkCv> = {};
  if (role.cvRequired || cvRaw) {
    cvCheck = checkCv(cvRaw);
    if (cvCheck.error) errors.cvFile = cvCheck.error;
  }
  if (!app || errors.cvFile) return { ok: false as const, errors };

  try {
    if (cvCheck.cv && cvCheck.bytes) {
      const id = crypto.randomUUID();
      await db.put("cv_files", id, { id, ...cvCheck.cv, size: cvCheck.bytes.length, uploadedAt: new Date().toISOString() });
      app.cvFile = { id, name: cvCheck.cv.name, type: cvCheck.cv.type, size: cvCheck.bytes.length };
    }
    await createCandidate(role.slug, app);
  } catch (e) {
    console.error(e);
    return { ok: false as const, errors: { form: "Something went wrong saving your application. Please try again." } };
  }
  return { ok: true as const };
}
