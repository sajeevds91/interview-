import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Admin-only download of an uploaded CV. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response("Not authorised", { status: 401 });
  const { id } = await params;
  const f = await db.get<{ name: string; type: string; data: string }>("cv_files", id);
  if (!f) return new Response("Not found", { status: 404 });
  const inline = f.type === "application/pdf" || f.type.startsWith("image/");
  return new Response(Buffer.from(f.data, "base64"), {
    headers: {
      "Content-Type": f.type,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${f.name.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
