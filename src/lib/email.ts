import { Resend } from "resend";
import { siteConfig } from "@/config/site";

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.includes("xxxx")) return null;
  return new Resend(key);
}

export async function sendBookingInquiryConfirmation(params: {
  to: string;
  fullName: string;
  referenceCode: string;
  pilgrimageType: string;
  departureCity: string;
  preferredTravelDate: string;
  travelerCount: number;
}) {
  const resend = getResendClient();
  if (!resend) {
    return { sent: false, reason: "Resend API key not configured" };
  }

  const from =
    process.env.RESEND_FROM_EMAIL ||
    `${siteConfig.name} <noreply@royalhajjumrah.com>`;

  try {
    await resend.emails.send({
      from,
      to: params.to,
      subject: `Pilgrimage Inquiry Received (${params.referenceCode}) — ${siteConfig.name}`,
      html: `
        <div style="font-family: Georgia, serif; background: #FAF8F1; padding: 32px; color: #252525;">
          <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2DAC9; border-radius: 16px; padding: 32px;">
            <p style="color: #C6A15B; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0;">${siteConfig.name}</p>
            <h1 style="color: #0B3D2E; font-size: 24px; margin: 12px 0;">Assalamu Alaikum, ${params.fullName}</h1>
            <p style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6;">
              We have received your ${params.pilgrimageType} booking inquiry. A pilgrimage coordinator will review your preferred dates and reach out shortly.
            </p>
            <div style="background: #FAF8F1; border-left: 4px solid #064E3B; padding: 16px; margin: 20px 0; font-family: Arial, sans-serif; font-size: 14px;">
              <div><strong>Reference Code:</strong> ${params.referenceCode}</div>
              <div><strong>Departure City:</strong> ${params.departureCity}</div>
              <div><strong>Preferred Date:</strong> ${params.preferredTravelDate}</div>
              <div><strong>Travelers:</strong> ${params.travelerCount}</div>
            </div>
            <p style="font-family: Arial, sans-serif; font-size: 13px; color: #5A5A55;">
              Need immediate assistance? Reach us via WhatsApp or email ${siteConfig.supportEmail}.
            </p>
          </div>
        </div>
      `,
    });
    return { sent: true };
  } catch (error) {
    console.error("Resend email error:", error);
    return { sent: false, reason: "Email dispatch failed" };
  }
}
