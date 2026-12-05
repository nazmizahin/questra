import ProfileEditor from "@/components/profile-editor";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import AccountMenu from "@/components/account-menu";

type PostedQuest = {
  id: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  status: string;
  time: string;
  createdAt: number;
};

type ProfileStats = {
  totalJobsPosted: number;
  jobsCompleted: number;
  totalIncomeEarned: number;
};

export const dynamic = "force-dynamic";

function getStatusStyle(status: string) {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    case "in_progress":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "in_progress":
      return "In Progress";
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

export default async function ProfilePage() {
  const requestHeaders = await headers();
  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-5">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-black text-[#192b20]">
            Sign in to view your profile
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Log in to view your Questra dashboard.
          </p>
          <a
            href="/login"
            className="mt-6 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20]"
          >
            Log in
          </a>
        </div>
      </main>
    );
  }

  const { env } = getCloudflareContext();
  const db = env.questra_db;
  const userId = session.user.id;

  const [postedCountResult, completedResult, questsResult] =
    await Promise.all([
      db
        .prepare(`
          SELECT COUNT(*) AS totalJobsPosted
          FROM quests
          WHERE userId = ?
        `)
        .bind(userId)
        .first<{ totalJobsPosted: number }>(),

      db
        .prepare(`
          SELECT
            COUNT(*) AS jobsCompleted,
            COALESCE(SUM(quests.payment), 0) AS totalIncomeEarned
          FROM quest_applications
          INNER JOIN quests
            ON quest_applications.questId = quests.id
          WHERE quest_applications.userId = ?
            AND quest_applications.status = 'accepted'
            AND quests.status = 'completed'
        `)
        .bind(userId)
        .first<{
          jobsCompleted: number;
          totalIncomeEarned: number;
        }>(),

      db
        .prepare(`
          SELECT
            id,
            title,
            description,
            category,
            payment,
            location,
            status,
            time,
            createdAt
          FROM quests
          WHERE userId = ?
          ORDER BY createdAt DESC
        `)
        .bind(userId)
        .all<PostedQuest>(),
    ]);

  const stats: ProfileStats = {
    totalJobsPosted: Number(postedCountResult?.totalJobsPosted ?? 0),
    jobsCompleted: Number(completedResult?.jobsCompleted ?? 0),
    totalIncomeEarned: Number(completedResult?.totalIncomeEarned ?? 0),
  };

  const quests = questsResult.results;
  const initial = session.user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <main className="min-h-screen bg-[#f7f8f5] pb-12 text-[#17251d]">
      <header className="border-b border-gray-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c5f36b] text-xl font-black">
              Q
            </div>
            <span className="text-2xl font-black tracking-tight">
              Questra<span className="text-[#91c93e]">.</span>
            </span>
          </a>

          <AccountMenu
            name={session.user.name}
            email={session.user.email}
          />
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 lg:px-8">
        <section>
          <p className="text-sm font-bold text-[#77a92d]">
            YOUR ACCOUNT
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#192b20] sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-3 text-sm leading-7 text-gray-500">
            Manage your account and keep track of your Questra journey.
          </p>
        </section>

        <ProfileEditor
            name={session.user.name}
            email={session.user.email}
        />

        <section>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-5">
              <p className="text-sm font-medium text-gray-500">
                Total Jobs Posted
              </p>
              <p className="mt-3 text-3xl font-black text-[#192b20]">
                {stats.totalJobsPosted}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                SideQuests you created
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5">
              <p className="text-sm font-medium text-gray-500">
                Jobs Completed
              </p>
              <p className="mt-3 text-3xl font-black text-[#192b20]">
                {stats.jobsCompleted}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Jobs you completed for others
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5">
              <p className="text-sm font-medium text-gray-500">
                Total Income Earned
              </p>
              <p className="mt-3 text-3xl font-black text-[#659b2c]">
                RM{stats.totalIncomeEarned.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                From completed jobs only
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-xl font-black text-[#192b20]">
              My Posted SideQuests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              View all the tasks you have created and their current status.
            </p>
          </div>

          <div className="space-y-4">
            {quests.length > 0 ? (
              quests.map((quest) => (
                <article
                  key={quest.id}
                  className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f0f5e9] px-3 py-1 text-xs font-bold text-[#648d35]">
                          {quest.category}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(quest.status)}`}
                        >
                          {getStatusLabel(quest.status)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#192b20]">
                        {quest.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {quest.description}
                      </p>
                      <p className="mt-3 text-xs text-gray-400">
                        Location: {quest.location}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Deadline: {quest.time}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-gray-400">
                        PAYMENT
                      </p>
                      <p className="mt-1 text-xl font-black text-[#659b2c]">
                        RM{Number(quest.payment).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">
                    <a
                      href={`/quests/${quest.id}`}
                      className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
                    >
                      View Quest →
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                <h3 className="text-lg font-bold text-gray-800">
                  No SideQuests posted yet
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Your posted tasks will appear here.
                </p>
                <a
                  href="/post"
                  className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20]"
                >
                  Post a SideQuest
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}