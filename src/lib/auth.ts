
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";
import {
  APIError,
  createAuthMiddleware,
} from "better-auth/api";
import { sendVerificationEmail } from "@/lib/email";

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

    // Existing email verification delivery
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail({
          to: user.email,
          url,
        });
      },
    },

    // Keep existing email/password registration restriction for now
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email") {
          return;
        }

        const email =
          typeof ctx.body?.email === "string"
            ? ctx.body.email.trim().toLowerCase()
            : "";

        const isValidIIUMEmail =
          /^[^\s@]+@live\.iium\.edu\.my$/.test(email);

        if (!isValidIIUMEmail) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Please register using your @live.iium.edu.my university email address.",
          });
        }

        return {
          context: {
            ...ctx,
            body: {
              ...ctx.body,
              email,
            },
          },
        };
      }),
    },
  });
}
