
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");

  async function handleGoogleSignIn() {
    setError("");
    setGoogleLoading(true);

    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (authError) {
        setError(
          authError.message || "Unable to sign in with Google. Please try again."
        );
        setGoogleLoading(false);
      }
    } catch {
      setError("Something went wrong with Google Sign-In. Please try again.");
      setGoogleLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setVerificationMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@live\.iium\.edu\.my$/.test(normalizedEmail)) {
      setError("Please use your @live.iium.edu.my email address.");
      return;
    }

    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: normalizedEmail,
        password,
      });

      if (authError) {
        setError(
          authError.message || "Invalid email or password. Please try again."
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setVerificationMessage("");
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@live\.iium\.edu\.my$/.test(normalizedEmail)) {
      setError("Please enter your @live.iium.edu.my email address first.");
      return;
    }

    setVerificationLoading(true);

    try {
      const { error: verificationError } =
        await authClient.sendVerificationEmail({
          email: normalizedEmail,
          callbackURL: "/",
        });

      if (verificationError) {
        setError(
          verificationError.message ||
            "Unable to send verification email. Please try again."
        );
        return;
      }

      setVerificationMessage(
        "Verification email requested. Please check your Outlook inbox and Junk Email folder."
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setVerificationLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f9fbf6] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 flex justify-center text-3xl font-extrabold tracking-tight text-[#77a92d]"
        >
          Questra.
        </Link>

        <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back!
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Log in to continue your campus side quests.
            </p>
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading || verificationLoading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              className="h-5 w-5"
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                transform="translate(0 4)"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.93 46.98 31.77 46.98 24.55z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
                transform="translate(0 4)"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                transform="translate(0 -4)"
              />
            </svg>
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium text-gray-400">
              OR LOG IN WITH EMAIL
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                IIUM email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="yourname@live.iium.edu.my"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#77a92d] focus:ring-2 focus:ring-[#77a92d]/15"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#77a92d] focus:ring-2 focus:ring-[#77a92d]/15"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading || verificationLoading}
              className="w-full rounded-xl bg-[#77a92d] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#669425] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={verificationLoading || loading || googleLoading}
              className="w-full rounded-xl border border-[#77a92d] px-4 py-3 text-sm font-bold text-[#77a92d] transition hover:bg-[#77a92d]/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {verificationLoading
                ? "Sending verification email..."
                : "Resend verification email"}
            </button>

            {verificationMessage && (
              <p role="status" className="text-center text-sm text-green-600">
                {verificationMessage}
              </p>
            )}
          </div>

          <p className="mt-7 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#77a92d] hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Your Campus. Your Side Quests. Your Earnings.
        </p>
      </div>
    </main>
  );
}
