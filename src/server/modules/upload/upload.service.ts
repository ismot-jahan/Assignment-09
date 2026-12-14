import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { env } from "@/lib/env";
import { ApiError } from "../../errors";

// base64 string (~5MB image = ~7MB base64)
const uploadSchema = z.strictObject({ image: z.string().min(100).max(8_000_000) });

// The client sends raw base64 (not a data URL) — so the type is detected from magic bytes
function sniffImageType(buf: Buffer) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (
    buf.length > 8 &&
    buf[0] === 0x89 &&
    buf.subarray(1, 4).toString("ascii") === "PNG"
  )
    return "png";
  if (buf.length > 4 && buf.subarray(0, 4).toString("ascii") === "GIF8") return "gif";
  if (
    buf.length > 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  )
    return "webp";
  if (buf.length > 12 && buf.subarray(4, 8).toString("ascii") === "ftyp") return "avif";
  return null;
}

export async function uploadImage(input: unknown) {
  const { image } = uploadSchema.parse(input);

  // With an IMGBB key, upload externally
  if (env.IMGBB_API_KEY) {
    const form = new FormData();
    form.append("image", image);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${env.IMGBB_API_KEY}`, {
      method: "POST",
      body: form,
    });
    const json = (await response.json().catch(() => null)) as { data?: { url?: string } } | null;
    if (!response.ok || !json?.data?.url) throw new ApiError(502, "Image upload failed");

    return { url: json.data.url };
  }

  // Fallback (when no key): save under public/uploads and serve it same-origin
  // at /uploads/<file>. NOTE: on Vercel the filesystem is ephemeral — use
  // IMGBB_API_KEY (or another object store) in production for durable uploads.
  const buf = Buffer.from(image, "base64");
  const type = sniffImageType(buf);
  if (!type) throw new ApiError(400, "Provide a valid image file (jpg, png, gif, webp or avif)");

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}.${type}`;
  await writeFile(path.join(dir, filename), buf);

  return { url: `/uploads/${filename}` };
}
