import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Serves a candidate's uploaded CV to signed-in admins only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const { id } = await params;
  if (!/^[\w-]{10,64}$/.test(id)) return new Response("Not found", { status: 404 });
  const f = await db.getFile(id);
  if (!f) return new Response("Not found", { status: 404 });
  const inline = f.meta.type === "application/pdf" || f.meta.type.startsWith("image/");
  return new Response(new Uint8Array(f.data), {
    headers: {
      "Content-Type": f.meta.type,
      "Content-Length": String(f.data.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.meta.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
      "Cache-Control": "private, no-store",
    },
  });
}
