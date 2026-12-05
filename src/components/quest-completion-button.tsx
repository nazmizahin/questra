
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type QuestCompletionButtonProps = {
  questId: string;
};

export default function QuestCompletionButton({
  questId,
}: QuestCompletionButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleComplete() {
    const confirmed = window.confirm(
      "Have you confirmed that this SideQuest has been completed? This action cannot be undone."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/quests/${questId}/complete`,
        {
          method: "POST",
        }
      );

      const data: {
        error?: string;
        message?: string;
      } = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to complete this SideQuest.");
        return;
      }

      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        Your SideQuest is in progress
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        Once the student has completed the task, you can mark this
        SideQuest as completed. The student will then see it in their
        completed activities.
      </p>

      {error && (
        <p className="mt-4 rounded-xl bg-white p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleComplete}
        disabled={loading}
        className="mt-5 rounded-full bg-[#1f7a45] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#176238] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Completing..." : "Mark as Completed"}
      </button>
    </section>
  );
}