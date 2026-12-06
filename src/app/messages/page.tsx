import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import ConversationList from "@/components/conversation-list";

export default async function MessagesPage() {
  const requestHeaders = await headers();

  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  return (
    <main className="min-h-screen bg-[#f7f8f5] pb-24 text-[#17251d] md:pb-12">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 lg:px-8">

        {/* Page heading */}
        <section>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#192b20] sm:text-4xl">
            Messages
          </h1>

        </section>
        {session ? (
          <ConversationList />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-bold text-[#192b20]">
              Sign in to view your messages
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Sign in to chat with other students about your SideQuests.
            </p>

            <a
              href="/login"
              className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
            >
              Log in
            </a>
          </div>
        )}
      </div>

      <footer className="mt-12 border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-400">
        © 2026 Questra. Made for students, by students.
      </footer>
    </main>
  );
}