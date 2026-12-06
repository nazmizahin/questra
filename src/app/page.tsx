import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import AccountMenu from "@/components/account-menu";
import NotificationBell from "@/components/notification-bell";
import UnreadMessageBadge from "@/components/unread-message-badge";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  taskTime: string;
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

const navigation = [
  { label: "Home", href: "/home", icon: "⌂" },
  { label: "Messages", href: "/messages", icon: "✉" },
  { label: "Post", href: "/post", icon: "+" },
  { label: "Activities", href: "/activities", icon: "▤" },
];

  export default async function Home() {
  const requestHeaders = await headers();

  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  const isLoggedIn = !!session;

  // Connect to the local Cloudflare D1 database
const { env } = getCloudflareContext();

const db = env.questra_db;

// Retrieve the latest available SideQuests
const questResult = await db
  .prepare(`
    SELECT
      quests.id,
      quests.title,
      quests.description,
      quests.category,
      quests.payment,
      quests.location,
      quests.time AS taskTime,
      quests.createdAt,
      "user".name AS posterName
    FROM quests
    INNER JOIN "user"
      ON quests.userId = "user".id
    WHERE quests.status = 'open'
    ORDER BY quests.createdAt DESC
    LIMIT 50
  `)
  .all<Quest>();

const quests = questResult.results;

  return (
    <main
      id="home"
      className="min-h-screen bg-[#f7f8f5] pb-24 text-[#17251d] md:pb-0"
    >
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c5f36b] text-xl font-black">
              Q
            </div>
            <span className="text-2xl font-black tracking-tight">
              Questra<span className="text-[#91c93e]">.</span>
            </span>
          </a>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-10 md:flex">
            <a href="/home" className="text-sm font-bold text-[#77a92d]">
              Home
            </a>
			      <a
              href="/messages"
              className="flex items-center text-sm font-semibold text-gray-500 hover:text-[#77a92d]"
            >
              Messages
              {session && <UnreadMessageBadge />}
            </a>
            <a href="/post" className="text-sm font-bold text-gray-700 hover:text-[#77a92d]">
              Post
            </a>
            <a href="/activities" className="text-sm font-semibold text-gray-500 hover:text-[#77a92d]">
              Activities
            </a>
          

          </nav>



		  {/* Top-right account area */}
<div className="flex items-center gap-3">
  {session ? (
    <>
      <NotificationBell />

      <AccountMenu
        name={session.user.name}
        email={session.user.email}
      />
    </>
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

      {/* Main content */}
      <div className="mx-auto max-w-5xl space-y-9 px-5 py-8 lg:px-8">

        {/* Hero section with How Questra Works */}
        
{/* Open Hero section */}
<section className="py-8 sm:py-12">
  <div className="max-w-3xl">

    <h1 className="text-4xl font-black leading-tight tracking-tight text-[#192b20] sm:text-6xl">
      Got a task?
      <br />
      Make it a <span className="text-[#77a92d]">Side Quest.</span>
    </h1>

    <p className="mt-5 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
      Find a helping hand, earn extra cash or offer your skills. Opportunities start right here on campus.
    </p>

    <div className="mt-7 flex flex-wrap gap-3">
      <a
        href="#available-quests"
        className="rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
      >
        Explore Quests
      </a>

      <a
        href="/post"
        className="rounded-full border border-gray-300 px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-white"
      >
        Post SideQuest
      </a>
    </div>
  </div>
</section>

        {/* Available quests heading */}
        <section id="available-quests" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                Available Side Quests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Discover tasks posted by fellow students.
              </p>
            </div>

            <span className="rounded-full bg-[#eaf7d8] px-3 py-1.5 text-xs font-bold text-[#598b20]">
              {quests.length} available
            </span>
          </div>
        </section>

        
{/* Quest cards */}
<section className="space-y-4">
  {quests.length > 0 ? (
    quests.map((quest) => (
      <article
        key={quest.id}
        className="rounded-2xl border border-gray-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#f0f5e9] px-3 py-1 text-xs font-bold text-[#648d35]">
                {quest.category}
              </span>

              <span className="text-xs text-gray-400">
                Posted {getPostedTime(quest.createdAt)}
              </span>
            </div>

            <h3 className="text-lg font-bold tracking-tight">
              {quest.title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {quest.description}
            </p>

            <p className="mt-2 text-xs font-medium text-[#659b2c]">
              Deadline: {quest.taskTime}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-xs font-medium text-gray-400">
              PAYMENT (QR/Cash)
            </p>

            <p className="mt-1 text-2xl font-black text-[#659b2c]">
              RM{Number(quest.payment).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-black text-blue-700">
              {getInitials(quest.posterName)}
            </div>

            <div>
              <p className="text-sm font-bold">
                {quest.posterName}
              </p>

              <p className="text-xs text-gray-400">
                Location: {quest.location}
              </p>
            </div>
          </div>

          <a
  href={`/quests/${quest.id}`}
  className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
>
  View Quest
</a>
        </div>
      </article>
    ))
  ) : (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
      <h3 className="text-lg font-bold text-gray-800">
        No SideQuests available yet
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        Be the first to post a task and find someone to help!
      </p>

      <a
        href="/post"
        className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
      >
        Post a SideQuest
      </a>
    </div>
  )}
</section>

{quests.length > 0 && (
  <p className="py-4 text-center text-xs text-gray-400">
    You're all caught up! Check back for new Side Quests.
  </p>
)}
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
  <div className="mx-auto flex max-w-lg items-center justify-around">
    {navigation.map((item) => (
      <a
        key={item.label}
        href={item.href}
        className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-1 text-[10px] font-semibold transition ${
          item.label === "Home"
            ? "text-[#77a92d]"
            : "text-gray-400 hover:text-[#77a92d]"
        }`}
      >
        <span className="text-xl leading-6">{item.icon}</span>

        <span className="flex items-center">
          {item.label}
          {item.label === "Messages" && session && (
        <UnreadMessageBadge />
        )}
        </span>
      </a>
    ))}
  </div>
</nav>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-5 py-6 text-center text-xs text-gray-400">
        © 2026 Questra. Made for students, by students.
      </footer>
    </main>
  );
}