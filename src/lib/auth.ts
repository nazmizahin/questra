import { admin } from "better-auth/plugins";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";

const DEMO_EMAILS = new Set([
  "judge1@questra.test",
  "judge2@questra.test",
]);

export function getAuth() {
  const { env } = getCloudflareContext();

  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is not configured");
  }

  if (!baseURL) {
    throw new Error("BETTER_AUTH_URL is not configured");
  }

  if (!googleClientId || !googleClientSecret) {
    throw new Error("Google OAuth credentials are not configured");
  }

  return betterAuth({
    database: env.questra_db,
    secret,
    baseURL,

    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
    },

    plugins: [admin()],

    socialProviders: {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
        prompt: "select_account",
      },
    },

    user: {
      validateUserInfo: async ({ source, user }) => {
        if (source.method === "oauth" && source.oauth?.providerId === "google") {
          const profile = source.oauth.profile;

          const email =
            typeof profile?.email === "string"
              ? profile.email.trim().toLowerCase()
              : "";

          const isVerifiedGoogleEmail =
            profile?.email_verified === true;

          const isValidStudentEmail =
            /^[^\s@]+@student\.iium\.edu\.my$/.test(email);

          if (!isVerifiedGoogleEmail || !isValidStudentEmail) {
            return {
              error: "IIUM_STUDENT_EMAIL_REQUIRED",
              errorDescription:
                "Please use a verified @student.iium.edu.my Google account.",
            };
          }

          return;
        }

        if (source.method === "email-password") {
          const email =
            typeof user.email === "string"
              ? user.email.trim().toLowerCase()
              : "";

          if (
            source.action === "create-user" &&
            !DEMO_EMAILS.has(email)
          ) {
            return {
              error: "DEMO_ACCOUNT_ONLY",
              errorDescription:
                "Email and password registration is restricted to approved demo accounts.",
            };
          }
        }
      },
    },
  });
}