
"use client";

import { useState } from "react";

type QuestApplicationFormProps = {
  questId: string;
  email: string;
  initialName: string;
  isLoggedIn: boolean;
  isOwner: boolean;
  isAvailable: boolean;
};

export default function QuestApplicationForm({
  questId,
  email,
  initialName,
  isLoggedIn,
  isOwner,
  isAvailable,
}: QuestApplicationFormProps) {
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState(initialName);
  const [matricNumber, setMatricNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!termsAccepted) {
      setError("Please agree to the terms before submitting.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `/api/quests/${questId}/applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName,
            matricNumber,
            phoneNumber,
            message,
            termsAccepted,
          }),
        }
      );

      const data: {
        error?: string;
        message?: string;
        applicationId?: string;
        } = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to submit your application.");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <section className="mt-8 rounded-2xl border border-[#d8edbd] bg-[#f0f8e8] p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dff1c9] text-2xl text-[#598b20]">
          ✓
        </div>

        <h2 className="mt-4 text-xl font-black text-[#192b20]">
          Congratulations! You got the job!
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Your application has been submitted successfully. This SideQuest
          is now secured by you.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-8 rounded-2xl bg-[#192b20] p-6 text-white sm:p-7">
      <h2 className="text-lg font-black">
        Interested in this SideQuest?
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-300">
        Take this job and complete your applicant details to secure it.
        The first successful submission gets the job.
      </p>

      {isOwner ? (
        <p className="mt-5 rounded-xl bg-white/10 p-4 text-sm text-gray-200">
          You posted this SideQuest. You cannot apply for your own job.
        </p>
      ) : !isAvailable ? (
        <p className="mt-5 rounded-xl bg-white/10 p-4 text-sm text-gray-200">
          This SideQuest is no longer available.
        </p>
      ) : !isLoggedIn ? (
        <a
          href="/login"
          className="mt-5 inline-flex rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-black text-[#192b20] transition hover:bg-[#b4e45a]"
        >
          Log in to Take This Job
        </a>
      ) : (
        <>
          {!showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-5 w-full rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-black text-[#192b20] transition hover:bg-[#b4e45a] sm:w-auto"
            >
              Take This Job →
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  Applicant Information
                </p>
                <p className="mt-1 text-xs text-gray-300">
                  Please provide your details before submitting.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-[#192b20] outline-none focus:border-[#c5f36b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Matric Number *
                </label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={matricNumber}
                  onChange={(e) => setMatricNumber(e.target.value)}
                  placeholder="Enter your matric number"
                  className="w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-[#192b20] outline-none focus:border-[#c5f36b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={25}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 0123456789"
                  className="w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-[#192b20] outline-none focus:border-[#c5f36b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-gray-300 outline-none"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Retrieved from your Questra account.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Application Statement *
                </label>
                <textarea
                  required
                  maxLength={1000}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself and briefly explain why you're suitable for this job..."
                  className="w-full resize-y rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-[#192b20] outline-none focus:border-[#c5f36b]"
                />
                <p className="mt-1 text-right text-xs text-gray-400">
                  {message.length}/1000 characters
                </p>
              </div>

              <div className="rounded-xl bg-white/10 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#c5f36b]"
                  />
                  <span className="text-sm leading-6 text-gray-200">
                    I confirm that the information provided is accurate.
                    I understand that submitting this application will
                    secure the SideQuest for me if it is still available.
                  </span>
                </label>
              </div>

              {error && (
                <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-black text-[#192b20] transition hover:bg-[#b4e45a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Submit Application"}
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                  className="rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10 disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>

              <p className="text-center text-xs text-gray-400">
                Your job is only secured after a successful submission.
              </p>
            </form>
          )}
        </>
      )}
    </section>
  );
}