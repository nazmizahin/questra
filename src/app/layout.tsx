import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import AppNavigation from "@/components/app-navigation";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Questra",
  description: "Find and complete small tasks with fellow students.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const auth = getAuth();

  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppNavigation
          session={
            session
              ? {
                  name: session.user.name,
                  email: session.user.email,
                }
              : null
          }
        />
        {children}
      </body>
    </html>
  );
}