import crypto from "crypto";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const senderEmail = process.env.EMAIL_FROM;

export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

export async function sendOtpEmail(email, otp) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }
  if (!senderEmail) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  const subject = "Your PETROLO verification code";
  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <div style="max-width: 560px; margin: 0 auto; padding: 32px 24px; border: 1px solid #f3f4f6; border-radius: 16px; background: #ffffff;">
        <div style="font-size: 28px; font-weight: 700; color: #111827; letter-spacing: 0.04em; margin-bottom: 24px;">PETROLO</div>
        <p style="margin: 0 0 16px; font-size: 18px;">Your verification code is:</p>
        <div style="font-size: 36px; letter-spacing: 0.32em; font-weight: 700; padding: 20px 16px; border-radius: 12px; background: #fef3c7; color: #111827; text-align: center; margin: 16px 0 20px;">${otp}</div>
        <p style="margin: 0; font-size: 14px; color: #4b5563;">This code expires in 5 minutes.</p>
        <p style="margin: 12px 0 0; font-size: 14px; color: #4b5563;">For your security, do not share this code with anyone.</p>
        <p style="margin: 12px 0 0; font-size: 14px; color: #4b5563;">If you did not request this code, you can safely ignore this email.</p>
      </div>
    </div>
  `;

  try {
    const result = await resend.emails.send({
      from: senderEmail,
      to: [email],
      subject,
      html,
    });

    if (result.error) {
        throw new Error(result.error.message);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to send OTP email via Resend:", error.message);
    throw new Error("Failed to send verification email.");
  }
}
