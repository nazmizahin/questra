
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import AccountMenu from "@/components/account-menu";

type Activity = {
  applicationId: string;
  questId: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  taskTime: string;
  applicationStatus: string;
  questStatus: string;
  posterName: string;
  applicationCreatedAt: number;
};

function getStatusStyle(status: string) {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return "In Progress";
  }
}

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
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
            Sign in to view your Activities
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Log in to track the SideQuests you have secured.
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

  const result = await db
    .prepare(`
      SELECT
        quest_applications.id AS applicationId,
        quests.id AS questId,
        quests.title,
        quests.description,
        quests.category,
        quests.payment,
        quests.location,
        quests.time AS taskTime,
        quest_applications.status AS applicationStatus,
        quests.status AS questStatus,
        quest_applications.createdAt AS applicationCreatedAt,
        "user".name AS posterName
      FROM quest_applications
      INNER JOIN quests
        ON quest_applications.questId = quests.id
      INNER JOIN "user"
        ON quests.userId = "user".id
      WHERE quest_applications.userId = ?
        AND quest_applications.status IN ('accepted', 'cancelled')
      ORDER BY quest_applications.createdAt DESC
    `)
    .bind(session.user.id)
    .all<Activity>();

  const activities = result.results;

  return (
    <main className="min-h-screen bg-[#f7f8f5] pb-12 text-[#17251d]">
      {/* Header */}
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

      {/* Main content */}
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 lg:px-8">

        {/* Page heading */}
        <section>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#192b20] sm:text-4xl">
            My Activities
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500">
            Keep track of the SideQuests you have secured and their progress.
          </p>
        </section>

        {/* Activity count */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[#192b20]">
              Your SideQuests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              SideQuests you have successfully applied for.
            </p>
          </div>

        </section>

        {/* Activity cards */}
        <section className="space-y-4">
          {activities.length > 0 ? (
            activities.map((activity) => {
              const displayStatus =
                activity.applicationStatus === "cancelled"
                ? "cancelled"
                : activity.questStatus;

              return (
                <article
                  key={activity.applicationId}
                  className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f0f5e9] px-3 py-1 text-xs font-bold text-[#648d35]">
                          {activity.category}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(displayStatus)}`}
                        >
                          {getStatusLabel(displayStatus)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold tracking-tight text-[#192b20]">
                        {activity.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {activity.description}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-gray-400">
                        PAYMENT
                      </p>

                      <p className="mt-1 text-2xl font-black text-[#659b2c]">
                        RM{Number(activity.payment).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        POSTED BY
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.posterName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        LOCATION
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.location}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        TASK DEADLINE
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.taskTime}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">
                    <a
                      href={`/quests/${activity.questId}`}
                      className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
                    >
                      View Quest →
                    </a>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
              <h3 className="text-lg font-bold text-gray-800">
                No activities yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Once you successfully secure a SideQuest, it will appear here.
              </p>

              <a
                href="/"
                className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
              >
                Explore SideQuests
              </a>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
