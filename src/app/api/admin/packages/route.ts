import { NextResponse } from "next/server";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

const packageSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  pilgrimageType: z.enum(["HAJJ", "UMRAH", "CUSTOM_PILGRIMAGE", "VISA_ONLY"]),
  tier: z.enum(["ESSENTIAL", "EXECUTIVE", "ROYAL"]),
  durationDays: z.coerce.number().int().min(1),
  durationNights: z.coerce.number().int().min(1),
  makkahHotel: z.string().min(2),
  makkahDistance: z.string().min(2),
  madinahHotel: z.string().min(2),
  madinahDistance: z.string().min(2),
  accommodationBasis: z.string().min(2),
  pricePerPerson: z.coerce.number().positive(),
  seatsAvailable: z.coerce.number().int().min(0),
  shortDescription: z.string().min(10),
});

export async function POST(req: Request) {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = packageSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid travel package payload",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const pkg = await prisma.travelPackage.create({
    data: {
      ...parsed.data,
      departureCities: ["Mumbai", "New Delhi"],
      seatsTotal: Math.max(parsed.data.seatsAvailable, 20),
      fullDescription: parsed.data.shortDescription,
      imageUrl: "/images/hero/makkah-poster.jpg",
      isFeatured: true,
      isActive: true,
    },
  });

  revalidateCatalog();
  return NextResponse.json({ package: pkg }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const schema = z.object({
    packageId: z.string(),
    seatsAvailable: z.coerce.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const updated = await prisma.travelPackage.update({
    where: { id: parsed.data.packageId },
    data: {
      ...(parsed.data.seatsAvailable !== undefined
        ? { seatsAvailable: parsed.data.seatsAvailable }
        : {}),
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
    },
  });

  revalidateCatalog();
  return NextResponse.json({ package: updated });
}
