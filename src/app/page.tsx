
const quests = [
  {
    id: 1,
    title: "Help me clean my room",
    description:
      "Looking for someone to help tidy up my hostel room. Mainly sweeping, mopping and organising a few things.",
    category: "Cleaning",
    payment: "RM25",
    location: "Mahallah Ali",
    time: "10 minutes ago",
    initials: "AF",
    name: "Ahmad Faris",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    title: "Need help with assignment slides",
    description:
      "Looking for someone good at Canva to improve my presentation slides. Around 10 slides.",
    category: "Design",
    payment: "RM30",
    location: "Online",
    time: "35 minutes ago",
    initials: "SN",
    name: "Sarah Nadia",
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: 3,
    title: "Iron 8 pieces of clothes",
    description:
      "Need someone to help iron my clothes before the weekend. I'll provide the iron and everything needed.",
    category: "Daily Tasks",
    payment: "RM15",
    location: "Mahallah Zubair",
    time: "1 hour ago",
    initials: "MK",
    name: "Muhammad Khair",
    color: "bg-amber-100 text-amber-700",
  },
];

const navigation = [
  { label: "Home", href: "#home", icon: "⌂" },
  { label: "Post", href: "#post", icon: "+" },
  { label: "Activities", href: "#activities", icon: "▤" },
  { label: "Profile", href: "#profile", icon: "◉" },
];

// Temporary login state.
// We will connect this to Better Auth later.
const isLoggedIn = false;

export default function Home() {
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
              questra<span className="text-[#91c93e]">.</span>
            </span>
          </a>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#home" className="text-sm font-bold text-[#77a92d]">
              Home
            </a>
            <a href="#post" className="text-sm font-semibold text-gray-500 hover:text-[#77a92d]">
              Post a Side Quest
            </a>
            <a href="#activities" className="text-sm font-semibold text-gray-500 hover:text-[#77a92d]">
              Activities
            </a>
			<a href="#profile" className="text-sm font-semibold text-gray-500 hover:text-[#77a92d]">
			  Profile
			</a>
          </nav>

          {/* Top-right account area */}
          <div className="flex items-center gap-3">
            <a
              href="#post"
              className="rounded-full bg-[#c5f36b] px-4 py-2.5 text-sm font-bold transition hover:bg-[#b4e45a]"
            >
              <span className="hidden sm:inline">+ Post a Quest</span>
              <span className="sm:hidden">+ Post</span>
            </a>

            {isLoggedIn ? (
              <a
                href="#profile"
                aria-label="My Profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-[#eaf7d8] text-[#598b20] transition hover:bg-[#dff0c7]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </a>
            ) : (
              <a
                href="#login"
                className="hidden rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-50 sm:inline-flex"
              >
                Log in
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="mx-auto max-w-5xl space-y-9 px-5 py-8 lg:px-8">

        {/* Hero section with How Questra Works */}
        <section className="relative overflow-hidden rounded-3xl bg-[#192b20] p-7 text-white sm:p-10">
          <div className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#d2f79d]">
              <span className="h-2 w-2 rounded-full bg-[#c5f36b]" />
              YOUR CAMPUS, YOUR COMMUNITY
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              Got a task?
              <br />
              Make it a <span className="text-[#c5f36b]">Side Quest.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
              Find a helping hand, earn extra cash or offer your skills.
              Opportunities start right here on campus.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#available-quests"
                className="rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
              >
                Explore Quests →
              </a>
              <a
                href="#post"
                className="rounded-full border border-white/30 px-6 py-3 text-sm font-bold transition hover:bg-white/10"
              >
                Post a Task
              </a>
            </div>

            {/* How Questra Works */}
            <div className="mt-10 border-t border-white/15 pt-7">
              <p className="mb-5 text-xs font-bold uppercase tracking-widest text-[#c5f36b]">
                How Questra Works
              </p>

              <div className="grid gap-5 sm:grid-cols-3">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                    📝
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">1. Post a task</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-300">
                      Share what you need help with and set your payment.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                    🤝
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">2. Get connected</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-300">
                      Connect with another student who can help.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                    💸
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">3. Get it done</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-300">
                      Complete the task and earn your reward.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[35px] border-[#c5f36b]/10" />
          <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full bg-[#c5f36b]/10" />
        </section>

        {/* Available quests heading */}
        <section id="available-quests" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#81ae3d]">
                THE COMMUNITY BOARD
              </p>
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
          {quests.map((quest) => (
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
                      {quest.time}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold tracking-tight">
                    {quest.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {quest.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs font-medium text-gray-400">PAYMENT</p>
                  <p className="mt-1 text-2xl font-black text-[#659b2c]">
                    {quest.payment}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-black ${quest.color}`}
                  >
                    {quest.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{quest.name}</p>
                    <p className="text-xs text-gray-400">
                      📍 {quest.location}
                    </p>
                  </div>
                </div>

                <a
                  href="#apply"
                  className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
                >
                  View Quest →
                </a>
              </div>
            </article>
          ))}
        </section>

        <p className="py-4 text-center text-xs text-gray-400">
          You're all caught up! Check back for new Side Quests.
        </p>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-1 text-xs font-semibold transition ${
                item.label === "Home"
                  ? "text-[#77a92d]"
                  : "text-gray-400 hover:text-[#77a92d]"
              }`}
            >
              <span className="text-xl leading-6">{item.icon}</span>
              <span>{item.label}</span>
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
