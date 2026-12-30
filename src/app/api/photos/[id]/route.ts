import { prisma } from "@/lib/prisma";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const photo = await prisma.storePhoto.findUnique({
    where: { id: (await params).id },
  });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.content), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
