import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "Local files can only be saved while running the development server." }, { status: 404 });
  }
  try {
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");
    if (!(file instanceof File) || (kind !== "photos" && kind !== "videos") ||
        !(kind === "photos" ? file.type.startsWith("image/") : file.type.startsWith("video/"))) {
      return Response.json({ error: "Choose a matching image or video file." }, { status: 400 });
    }
    const name = `${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const folder = path.join(process.cwd(), "public", "media", kind);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), Buffer.from(await file.arrayBuffer()));
    return Response.json({ path: `/media/${kind}/${name}` });
  } catch {
    return Response.json({ error: "Could not save the file in the portfolio media folder." }, { status: 500 });
  }
}
