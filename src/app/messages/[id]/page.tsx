
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import AccountMenu from "@/components/account-menu";
import ConversationChat from "@/components/conversation-chat";

type ConversationPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ConversationPage({
  params,
}: ConversationPageProps) {
  const { id } = await params;

  const requestHeaders = await headers();
  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  return (
    <main className="min-h-screen bg-[#f7f8f5] pb-12 text-[#17251d]">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c5f36b] text-xl font-black">
              Q
            </div>

            <span className="text-2xl font-black tracking-tight">
              Questra<span className="text-[#91c93e]">.</span>
            </span>
          </a>

          <div className="flex items-center gap-3">
            {session ? (
              <AccountMenu
                name={session.user.name}
                email={session.user.email}
              />
            ) : (
              <a
                href="/login"
                className="rounded-full bg-[#c5f36b] px-5 py-2.5 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
              >
                Log in
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-6 px-5 py-10 lg:px-8">
        <div>
          <a
            href="/messages"
            className="text-sm font-semibold text-[#77a92d] hover:underline"
          >
            ← Back to Messages
          </a>

          <h1 className="mt-5 text-3xl font-black tracking-tight text-[#192b20] sm:text-4xl">
            Conversation
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Communicate directly with the other student about this SideQuest.
          </p>
        </div>

        {session ? (
          <ConversationChat
            conversationId={id}
            currentUserId={session.user.id}
          />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-bold text-[#192b20]">
              Sign in to view this conversation
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              You need to sign in to access your messages.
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