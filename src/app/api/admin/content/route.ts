import { NextResponse } from "next/server";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

const contentSchema = z.object({
  key: z.string().min(2),
  section: z.string().min(2),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  mediaUrl: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export async function POST(req: Request) {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = contentSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid content update" },
      { status: 400 },
    );
  }

  const content = await prisma.siteContent.upsert({
    where: { key: parsed.data.key },
    update: {
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      mediaUrl: parsed.data.mediaUrl,
      metadata: parsed.data.metadata,
    },
    create: {
      key: parsed.data.key,
      section: parsed.data.section,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      mediaUrl: parsed.data.mediaUrl,
      metadata: parsed.data.metadata,
    },
  });

  revalidateCatalog();
  return NextResponse.json({ content });
}
