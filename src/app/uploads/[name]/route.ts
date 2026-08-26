import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";

const uploadName = /^\d+-[0-9a-f-]{36}\.webp$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!uploadName.test(name)) return new Response("Not found", { status: 404 });

  const root = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads"));
  const filePath = path.resolve(root, name);
  if (path.dirname(filePath) !== root) return new Response("Not found", { status: 404 });

  try {
    const image = await readFile(/*turbopackIgnore: true*/ filePath);
    return new Response(image, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
