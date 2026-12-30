import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import sharp from "sharp";
export async function POST(req: Request) {
  if ((await requireAdminUser())?.role !== "ADMIN")
    return Response.json({ error: "Admin required" }, { status: 403 });
  try {
    if (
      !["image/png", "image/webp", "image/jpeg", "image/avif"].includes(
        req.headers.get("content-type") || "",
      )
    )
      throw Error();
    const bytes = await req.arrayBuffer();
    if (bytes.byteLength > 4200000) throw Error();
    const img = sharp(Buffer.from(bytes), { limitInputPixels: 36000000 });
    if (
      !["png", "webp", "jpeg", "heif"].includes(
        (await img.metadata()).format || "",
      )
    )
      throw Error();
    const content = new Uint8Array(
      await img
        .rotate()
        .resize({
          width: 2400,
          height: 2400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 92 })
        .toBuffer(),
    );
    const { id } = await prisma.storePhoto.create({
      data: { content },
      select: { id: true },
    });
    return Response.json({ url: "/api/photos/" + id });
  } catch {
    return Response.json(
      { error: "Use a JPG, PNG, AVIF or WebP up to 4 MB and 36 megapixels." },
      { status: 400 },
    );
  }
}
