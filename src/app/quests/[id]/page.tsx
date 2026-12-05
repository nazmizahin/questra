import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import AccountMenu from "@/components/account-menu";
import QuestApplicationForm from "@/components/quest-application-form";
import QuestCancellationButton from "@/components/quest-cancellation-button";
import QuestDeleteButton from "@/components/quest-delete-button";
import QuestCompletionButton from "@/components/quest-completion-button";

type Quest = {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  status: string;
  time: string;
  createdAt: number;
  posterName: string;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getPostedTime(timestamp: number) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 60000)
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

export default async function QuestDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // 1. Get the quest ID from the URL
  const { id } = await params;

  // 2. Check the current login session
  const requestHeaders = await headers();
  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  // 3. Retrieve the quest from D1
  const { env } = getCloudflareContext();
  const db = env.questra_db;

  const quest = await db
    .prepare(`
      SELECT
        quests.id,
        quests.userId,
        quests.title,
        quests.description,
        quests.category,
        quests.payment,
        quests.location,
        quests.status,
        quests.time,
        quests.createdAt,
        "user".name AS posterName
      FROM quests
      INNER JOIN "user"
        ON quests.userId = "user".id
      WHERE quests.id = ?
    `)
    .bind(id)
    .first<Quest>();

  // 4. Show the 404 page if the quest does not exist
  if (!quest) {
    notFound();
  }

  // 5. Check whether the current student secured this SideQuest.
  const acceptedApplication = session
    ? await db
        .prepare(`
          SELECT id
          FROM quest_applications
          WHERE questId = ?
            AND userId = ?
            AND status = 'accepted'
        `)
        .bind(id, session.user.id)
        .first()
    : null;

  return (
    <main className="min-h-screen bg-[#f7f8f5] pb-16 text-[#17251d]">
      {/* Top navigation */}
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
              <>
                <a
                  href="/login"
                  className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-[#192b20] transition hover:bg-gray-50"
                >
                  Log in
                </a>

                <a
                  href="/register"
                  className="rounded-full bg-[#c5f36b] px-5 py-2.5 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
                >
                  Sign up
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Quest details */}
      <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-[#77a92d]"
        >
          ← Back to available quests
        </a>

        <div className="mt-7 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-9">
          {/* Category and status */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-[#f0f5e9] px-4 py-1.5 text-xs font-bold text-[#648d35]">
              {quest.category}
            </span>

            <span className="rounded-full bg-[#eaf7d8] px-4 py-1.5 text-xs font-bold text-[#598b20]">
              {quest.status.replace("_", " ").toUpperCase()}
            </span>
          </div>

          {/* Title and payment */}
          <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <h1 className="text-3xl font-black leading-tight tracking-tight text-[#192b20] sm:text-4xl">
                {quest.title}
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Posted {getPostedTime(quest.createdAt)}
              </p>
            </div>

            <div className="shrink-0 rounded-2xl bg-[#f4f8ee] px-5 py-4 sm:text-right">
              <p className="text-xs font-bold text-gray-400">
                PAYMENT
              </p>

              <p className="mt-1 text-3xl font-black text-[#659b2c]">
                RM{Number(quest.payment).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="my-8 border-t border-gray-100" />

          {/* Description */}
          <section>
            <h2 className="text-lg font-black text-[#192b20]">
              About this SideQuest
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
              {quest.description}
            </p>
          </section>

          {/* Task information */}
          <section className="mt-8">
            <h2 className="text-lg font-black text-[#192b20]">
              Task Information
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#f7f8f5] p-4">
                <p className="text-xs font-bold text-gray-400">
                  LOCATION
                </p>

                <p className="mt-2 text-sm font-bold text-[#192b20]">
                  {quest.location}
                </p>
              </div>

              <div className="rounded-2xl bg-[#f7f8f5] p-4">
                <p className="text-xs font-bold text-gray-400">
                  DEADLINE / TASK TIME
                </p>

                <p className="mt-2 text-sm font-bold text-[#192b20]">
                  {quest.time}
                </p>
              </div>
            </div>
          </section>

          {/* Poster information */}
          <section className="mt-8">
            <h2 className="text-lg font-black text-[#192b20]">
              Posted By
            </h2>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gray-100 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-black text-blue-700">
                {getInitials(quest.posterName)}
              </div>

              <div>
                <p className="text-sm font-bold text-[#192b20]">
                  {quest.posterName}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Questra student community
                </p>
              </div>
            </div>
          </section>

          
{session?.user.id === quest.userId ? (
  quest.status === "open" ? (
    <QuestDeleteButton questId={quest.id} />
  ) : quest.status === "in_progress" ? (
    <QuestCompletionButton questId={quest.id} />
  ) : quest.status === "completed" ? (
    <div className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        SideQuest Completed!
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        This SideQuest has been marked as completed successfully.
      </p>
    </div>
  ) : (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        Your SideQuest
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        This SideQuest has been cancelled.
      </p>
    </div>
  )
) : acceptedApplication ? (
  quest.status === "in_progress" ? (
    <QuestCancellationButton questId={quest.id} />
  ) : quest.status === "completed" ? (
    <div className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        Congratulations! SideQuest Completed
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        The poster has marked this SideQuest as completed.
        Your completed activity will be reflected in your profile.
      </p>
    </div>
  ) : (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
      <h2 className="text-lg font-black text-[#192b20]">
        SideQuest Unavailable
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        This SideQuest is no longer available.
      </p>
    </div>
  )
) : (
  <QuestApplicationForm
    questId={quest.id}
    email={session?.user.email ?? ""}
    initialName={session?.user.name ?? ""}
    isLoggedIn={!!session}
    isOwner={false}
    isAvailable={quest.status === "open"}
  />
)}

        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-400">
        © 2026 Questra. Made for students, by students.
      </footer>
    </main>
  );
}