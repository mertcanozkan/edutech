import "server-only";

interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Sends e-mail via SMTP when SMTP_HOST is configured; otherwise prints the
 * message to the server console (handy in development).
 */
export async function sendMail(message: MailMessage): Promise<void> {
  if (!process.env.SMTP_HOST) {
    console.info(
      `\n[mail] To: ${message.to}\n[mail] Subject: ${message.subject}\n[mail] ${message.text}\n`,
    );
    return;
  }

  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });
  await transport.sendMail({
    from: process.env.MAIL_FROM ?? "EduTech <no-reply@edutech.local>",
    ...message,
  });
}

export function appUrl(path = ""): string {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}
