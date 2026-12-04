/** Shared (client + server) rules for CV uploads. */
export const CV_MAX_BYTES = 3 * 1024 * 1024; // keeps the request under Vercel's 4.5 MB body limit after base64
export const CV_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/msword": "Word",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "image/jpeg": "JPG",
  "image/png": "PNG",
};
export const CV_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png";

export type CvUpload = { name: string; type: string; data: string /* base64 */ };

export function checkCv(cv: unknown): { cv?: CvUpload; bytes?: Buffer; error?: string } {
  const c = cv as Partial<CvUpload> | undefined;
  if (!c || typeof c.data !== "string" || !c.data) return { error: "Please upload your CV" };
  const type = String(c.type ?? "");
  if (!CV_TYPES[type]) return { error: "CV must be a PDF, Word document, JPG or PNG" };
  const bytes = Buffer.from(c.data, "base64");
  if (!bytes.length) return { error: "That CV file looks empty — please try again" };
  if (bytes.length > CV_MAX_BYTES) return { error: "CV file is too large (max 3 MB)" };
  const name = String(c.name ?? "cv").replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "cv";
  return { cv: { name, type, data: c.data }, bytes };
}
