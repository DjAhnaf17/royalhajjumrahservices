import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  source: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = newsletterSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 },
      );
    }

    const url = process.env.DATABASE_URL;
    const dbReady = Boolean(
      url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"),
    );

    if (!dbReady)
      return NextResponse.json(
        { error: "Storage unavailable. Please retry later." },
        { status: 503 },
      );
    {
      await prisma.newsletterSubscriber.upsert({
        where: { email: parsed.data.email.toLowerCase() },
        update: { isSubscribed: true },
        create: {
          email: parsed.data.email.toLowerCase(),
          source: parsed.data.source || "homepage",
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Subscribed! You will receive upcoming Hajj & Umrah updates.",
    });
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json(
      { error: "Unable to process subscription right now." },
      { status: 500 },
    );
  }
}
