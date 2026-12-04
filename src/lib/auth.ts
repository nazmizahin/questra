
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { betterAuth } from "better-auth";
import { 
  APIError,
  createAuthMiddleware,
} from "better-auth/api";
import { sendVerificationEmail } from "@/lib/email";

export function getAuth() {
  // Get the Cloudflare environment for this request
  const { env } = getCloudflareContext();

  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;

  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is not configured");
  }

  if (!baseURL) {
    throw new Error("BETTER_AUTH_URL is not configured");
  }

  return betterAuth({
    // Cloudflare D1 database
    database: env.questra_db,

    // Authentication configuration
    secret,
    baseURL,

    // Email and password registration
    emailAndPassword: {
      enabled: true,
    },

    // Email verification delivery
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail({
          to: user.email,
          url,
        });
      },
    },

    // Restrict new registrations to IIUM students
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

    // Pass the normalized email to Better Auth.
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
