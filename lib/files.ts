export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png";

const TYPES: Record<string, { mime: string; magic: (b: Uint8Array) => boolean }> = {
  pdf: { mime: "application/pdf", magic: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magic: (b) => b[0] === 0x50 && b[1] === 0x4b,
  },
  doc: { mime: "application/msword", magic: (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 },
  jpg: { mime: "image/jpeg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  jpeg: { mime: "image/jpeg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  png: { mime: "image/png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
};

/** Checks a CV upload by extension, size and file signature. Returns the safe MIME type, or an error. */
export function checkCv(name: string, bytes: Uint8Array): { mime: string } | { error: string } {
  if (!bytes.length) return { error: "Please upload your CV" };
  if (bytes.length > CV_MAX_BYTES) return { error: "Your CV must be smaller than 5 MB" };
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const t = TYPES[ext];
  if (!t) return { error: "Please upload a PDF, Word document or photo (JPG / PNG)" };
  if (!t.magic(bytes)) return { error: "That file doesn't look like a valid " + ext.toUpperCase() + " file" };
  return { mime: t.mime };
}
