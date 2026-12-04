import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";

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

    // Email/password authentication is disabled
    emailAndPassword: {
      enabled: false,
    },

    // Google OAuth authentication
    socialProviders: {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
        prompt: "select_account",
      },
    },

    // Validate Google student accounts on the server
    user: {
      validateUserInfo: async ({ source }) => {
        if (source.oauth?.providerId !== "google") {
          return;
        }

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
      },
    },
  });
}