
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type QuestCancellationButtonProps = {
  questId: string;
};

export default function QuestCancellationButton({
  questId,
}: QuestCancellationButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this application? The SideQuest will become available to other students again."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/quests/${questId}/applications`,
        {
          method: "DELETE",
        }
      );

      const data: {
        error?: string;
        message?: string;
      } = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to cancel your application.");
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
    <section className="mt-8 rounded-2xl border border-red-100 bg-red-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        You secured this SideQuest!
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        If you can no longer complete this task, you can cancel your
        application. The SideQuest will then become available to other
        students.
      </p>

      {error && (
        <p className="mt-4 rounded-xl bg-white p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleCancel}
        disabled={loading}
        className="mt-5 rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Cancelling..." : "Cancel Application"}
      </button>
    </section>
  );
}
