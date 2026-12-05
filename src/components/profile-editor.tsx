
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type ProfileEditorProps = {
  name: string;
  email: string;
};

export default function ProfileEditor({
  name,
  email,
}: ProfileEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(name);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = newName.trim();

    if (!trimmedName) {
      setErrorMessage("Name cannot be empty.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const result = await authClient.updateUser({
        name: trimmedName,
      });

      if (result.error) {
        setErrorMessage(result.error.message || "Unable to update profile.");
        return;
      }

      setIsEditing(false);
      router.refresh();
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    setNewName(name);
    setErrorMessage("");
    setIsEditing(false);
  }

  const initial = name.trim().charAt(0).toUpperCase() || "U";

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#eaf7d8] text-2xl font-black text-[#598b20]">
            {initial}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-xl font-black text-[#192b20]">
              {name}
            </h2>
            <p className="mt-1 break-all text-sm text-gray-500">
              {email}
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Google account
            </p>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setErrorMessage("");
              setIsEditing(true);
            }}
            className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-bold text-[#192b20] transition hover:bg-gray-50"
          >
            Edit Profile
          </button>
        )}
      </div>

      {isEditing && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5 border-t border-gray-100 pt-6"
        >
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              maxLength={100}
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#91c93e]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              readOnly
              disabled
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
            />
            <p className="mt-2 text-xs text-gray-400">
              Your Google account email cannot be changed here.
            </p>
          </div>

          {errorMessage && (
            <p className="text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full bg-[#192b20] px-6 py-3 text-sm font-bold text-white hover:bg-[#314c38] disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="rounded-full border border-gray-200 px-6 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}