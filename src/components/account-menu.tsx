"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type AccountMenuProps = {
  name: string;
  email: string;
};

export default function AccountMenu({ name, email }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
      router.refresh();
    } catch (error) {
      console.error("Failed to sign out:", error);
      setIsSigningOut(false);
    }
  }

  const initial = name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open account menu"
        aria-expanded={isOpen}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-[#eaf7d8] text-sm font-bold text-[#598b20] transition hover:bg-[#dff0c7]"
      >
        {initial}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close account menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-gray-100 bg-white p-3 shadow-xl">
            <div className="border-b border-gray-100 px-3 py-3">
              <p className="truncate text-sm font-bold text-[#192b20]">
                {name}
              </p>
              <p className="mt-1 truncate text-xs text-gray-500">
                {email}
              </p>
            </div>

            <a
              href="#profile"
              onClick={() => setIsOpen(false)}
              className="mt-2 block rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              My Profile
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="mt-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              {isSigningOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
