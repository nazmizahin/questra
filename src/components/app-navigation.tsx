"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "@/components/account-menu";
import NotificationBell from "@/components/notification-bell";
import UnreadMessageBadge from "@/components/unread-message-badge";

type AppNavigationProps = {
  session: {
    name: string;
    email: string;
  } | null;
};

const navigation = [
  { label: "Home", href: "/", icon: "⌂" },
  { label: "Messages", href: "/messages", icon: "✉" },
  { label: "Post", href: "/post", icon: "+" },
  { label: "Activities", href: "/activities", icon: "▤" },
];

export default function AppNavigation({ session }: AppNavigationProps) {
  const pathname = usePathname();

  // Keep authentication pages focused on signing in or registering.
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/" || pathname.startsWith("/quests/");
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="Questra Home"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c5f36b] text-xl font-black text-[#192b20] shadow-sm transition group-hover:rotate-3 group-hover:scale-105">
              Q
            </div>

            <span className="text-2xl font-black tracking-tight text-[#192b20]">
              Questra<span className="text-[#91c93e]">.</span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-2 md:flex"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center rounded-full px-4 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#edf6df] font-bold text-[#598b20] hover:bg-[#e3f0d1]"
                      : "font-semibold text-gray-600 hover:bg-gray-100 hover:text-[#598b20]"
                  }`}
                >
                  {item.label}
                  {item.href === "/messages" && session && (
                    <UnreadMessageBadge />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {session ? (
              <>
                <NotificationBell />
                <AccountMenu name={session.name} email={session.email} />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full border border-gray-200 px-4 py-2.5 text-sm font-bold text-[#192b20] transition hover:border-gray-300 hover:bg-gray-50"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="rounded-full bg-[#c5f36b] px-4 py-2.5 text-sm font-bold text-[#192b20] shadow-sm transition hover:bg-[#b4e45a] hover:shadow"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200/70 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-around gap-1">
          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition ${
                  active
                    ? "bg-[#edf6df] text-[#598b20]"
                    : "text-gray-400 hover:bg-gray-50 hover:text-[#598b20]"
                }`}
              >
                <span className="relative text-xl leading-6">
                  {item.icon}
                  {item.href === "/messages" && session && (
                    <span className="absolute -right-3 -top-1">
                      <UnreadMessageBadge />
                    </span>
                  )}
                </span>

                <span className="flex items-center text-[10px] font-bold">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
