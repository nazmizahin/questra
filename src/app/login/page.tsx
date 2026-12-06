
"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

  async function handleDemoSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDemoLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        callbackURL: "/",
      });

      if (authError) {
        setError(
          authError.message || "Unable to sign in. Please check your credentials."
        );
        setDemoLoading(false);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setDemoLoading(false);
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

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || demoLoading}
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
                d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15-1.45-4.92-2.3-8.18-2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                transform="translate(0 -4)"
              />
            </svg>

            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          <p className="mt-3 text-center text-xs text-gray-400">
            For IIUM students with a verified @student.iium.edu.my account.
          </p>

          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              OR
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="mb-4">
            <h2 className="text-sm font-bold text-gray-800">
              Judge Demo Access
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Sign in using the demo credentials provided for evaluation.
              <div>
              <p className="font-semibold text-gray-700">Judge Account 1</p>
              <p>Email: judge1@questra.test</p>
              <p>Password: judge1questra</p>
              </div>
              <div>
              <p className="font-semibold text-gray-700">Judge Account 2</p>
              <p>Email: judge2@questra.test</p>
              <p>Password: judge2questra</p>
              </div>
            </p>
          </div>

          <form onSubmit={handleDemoSignIn} className="space-y-3">
            <div>
              <label
                htmlFor="demo-email"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Demo email
              </label>
              <input
                id="demo-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your demo email"
                disabled={demoLoading || googleLoading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#77a92d] focus:ring-2 focus:ring-[#77a92d]/15 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="demo-password"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <input
                id="demo-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                disabled={demoLoading || googleLoading}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#77a92d] focus:ring-2 focus:ring-[#77a92d]/15 disabled:bg-gray-50"
              />
            </div>

            <button
              type="submit"
              disabled={demoLoading || googleLoading || !email || !password}
              className="w-full rounded-xl bg-[#77a92d] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#679526] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {demoLoading ? "Signing in..." : "Sign in to Demo"}
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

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