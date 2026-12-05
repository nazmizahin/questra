
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type QuestDeleteButtonProps = {
  questId: string;
};

export default function QuestDeleteButton({
  questId,
}: QuestDeleteButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this SideQuest? It will be removed from the available listings."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/quests/${questId}`, {
        method: "DELETE",
      });

      const data: {
        error?: string;
        message?: string;
      } = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to delete this SideQuest.");
        return;
      }

      // Return the poster to the homepage after successful deletion.
      router.push("/");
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
        Manage Your SideQuest
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        You can remove this listing if you no longer need help.
        Only open SideQuests can be deleted.
      </p>

      {error && (
        <p className="mt-4 rounded-xl bg-white p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="mt-5 rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Deleting..." : "Delete SideQuest"}
      </button>
    </section>
  );
}
