import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";
import { sendBookingInquiryConfirmation } from "@/lib/email";

const inquirySchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(120),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(7, "Phone number is required").max(24),
  whatsapp: z.string().min(7, "WhatsApp number is required").max(24),
  departureCity: z.string().min(2, "Departure city is required").max(80),
  preferredTravelDate: z.string().min(4, "Preferred travel date is required"),
  travelerCount: z.coerce.number().int().min(1).max(50),
  pilgrimageType: z.enum(["HAJJ", "UMRAH", "CUSTOM_PILGRIMAGE", "VISA_ONLY"]),
  packageId: z.string().optional().nullable(),
  additionalNotes: z.string().max(1500).optional(),
  // Honeypot spam protection field — must remain empty
  website: z.string().max(0).optional(),
});

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"),
  );
}

export async function POST(req: Request) {
  try {
    const json = await req.json();

    // Silent reject if honeypot triggered
    if (typeof json?.website === "string" && json.website.trim().length > 0) {
      return NextResponse.json({
        success: true,
        referenceCode: generateReferenceCode("INQ"),
      });
    }

    const parsed = inquirySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid inquiry details.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const referenceCode = generateReferenceCode("INQ");
    const travelDate = new Date(data.preferredTravelDate);

    if (Number.isNaN(travelDate.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid preferred travel date." },
        { status: 400 },
      );
    }

    if (!isDatabaseConfigured())
      return NextResponse.json(
        { error: "Storage unavailable. Please retry later." },
        { status: 503 },
      );
    {
      const user = await getCurrentUser();
      await prisma.bookingInquiry.create({
        data: {
          referenceCode,
          userId: user?.id ?? null,
          packageId: data.packageId || null,
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          whatsapp: data.whatsapp,
          departureCity: data.departureCity,
          preferredTravelDate: travelDate,
          travelerCount: data.travelerCount,
          pilgrimageType: data.pilgrimageType,
          additionalNotes: data.additionalNotes || null,
          status: "NEW",
        },
      });
    }

    await sendBookingInquiryConfirmation({
      to: data.email,
      fullName: data.fullName,
      referenceCode,
      pilgrimageType: data.pilgrimageType,
      departureCity: data.departureCity,
      preferredTravelDate: data.preferredTravelDate,
      travelerCount: data.travelerCount,
    });

    return NextResponse.json({
      success: true,
      referenceCode,
      message:
        "Your pilgrimage inquiry has been recorded. A coordinator will contact you shortly.",
    });
  } catch (error) {
    console.error("Booking inquiry error:", error);
    return NextResponse.json(
      { error: "Unable to submit inquiry at the moment." },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("reference")?.trim();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!reference || !email) {
    return NextResponse.json(
      { error: "Reference code and email are required." },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Tracking lookup requires an active PostgreSQL connection." },
      { status: 503 },
    );
  }

  const inquiry = await prisma.bookingInquiry.findFirst({
    where: {
      referenceCode: reference,
      email,
    },
    include: {
      travelPackage: { select: { name: true, slug: true } },
    },
  });

  if (!inquiry) {
    return NextResponse.json(
      { error: "No matching booking inquiry found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    referenceCode: inquiry.referenceCode,
    pilgrimageType: inquiry.pilgrimageType,
    departureCity: inquiry.departureCity,
    preferredTravelDate: inquiry.preferredTravelDate,
    travelerCount: inquiry.travelerCount,
    status: inquiry.status,
    packageName: inquiry.travelPackage?.name ?? null,
    createdAt: inquiry.createdAt,
  });
}
