import { Resend } from "resend";

type VerificationEmailOptions = {
  to: string;
  url: string;
};

export async function sendVerificationEmail({
  to,
  url,
}: VerificationEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from: "Questra <verify@mail.questra.my>",
    to,
    subject: "Verify your Questra account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
        <h2>Welcome to Questra!</h2>
        <p>Thanks for joining our campus community.</p>
        <p>Please verify your university email address by clicking below:</p>
        <p>
          <a href="${url}"
             style="display:inline-block;padding:12px 20px;
             background:#2563eb;color:white;text-decoration:none;
             border-radius:8px;">
            Verify My Email
          </a>
        </p>
        <p>If you did not create a Questra account, you can ignore this email.</p>
      </div>
    `,
    text: `Welcome to Questra! Verify your email using this link: ${url}`,
  });

  if (error) {
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
}
