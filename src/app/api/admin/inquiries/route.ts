import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

const updateInquirySchema = z.object({
  inquiryId: z.string(),
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "CONFIRMED", "CANCELLED"]),
  adminNotes: z.string().max(1000).optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateInquirySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid inquiry update" },
      { status: 400 },
    );
  }

  const updated = await prisma.bookingInquiry.update({
    where: { id: parsed.data.inquiryId },
    data: {
      status: parsed.data.status,
      ...(parsed.data.adminNotes !== undefined
        ? { adminNotes: parsed.data.adminNotes }
        : {}),
    },
  });

  return NextResponse.json({ inquiry: updated });
}
