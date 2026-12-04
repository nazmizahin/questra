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
  const [verificationLoading, setVerificationLoading] = useState(false);
const [verificationMessage, setVerificationMessage] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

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
              disabled={loading}
              className="w-full rounded-xl bg-[#77a92d] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#669425] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="mt-4 space-y-3">
    <button
    type="button"
    onClick={handleResendVerification}
    disabled={verificationLoading}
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