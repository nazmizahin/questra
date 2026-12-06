
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import AccountMenu from "@/components/account-menu";
import ActivitiesTabs from "@/components/activities-tabs";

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

type PostedQuest = {
  questId: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  taskTime: string;
  questStatus: string;
  createdAt: number;
};

function getStatusStyle(status: string) {
  switch (status) {
    case "open":
      return "bg-green-100 text-green-700";
    case "in_progress":
      return "bg-blue-100 text-blue-700";
    case "completed":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "open":
      return "Open";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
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
            Log in to track the SideQuests you have posted and applied for.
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

  // Retrieve SideQuests posted by the logged-in user.
  const postedResult = await db
    .prepare(`
      SELECT
        id AS questId,
        title,
        description,
        category,
        payment,
        location,
        time AS taskTime,
        status AS questStatus,
        createdAt
      FROM quests
      WHERE userId = ?
      ORDER BY createdAt DESC
    `)
    .bind(session.user.id)
    .all<PostedQuest>();

  const postedQuests = postedResult.results;

  // Retrieve SideQuests the logged-in user has applied for.
  const applicationResult = await db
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

  const activities = applicationResult.results;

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
            Manage the SideQuests you have posted and keep track of the ones you have secured.
          </p>
        </section>

        {/* Activities tabs */}
        <ActivitiesTabs
          postedQuests={postedQuests}
          activities={activities}
        />

      </div>
    </main>
  );
}