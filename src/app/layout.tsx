import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NotificationProvider } from "@/features/notifications";
import { DateInputClickFix } from "@/components/DateInputClickFix";
import { SessionWatcher } from "@/features/auth/session";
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
  title: "FullTrailerLoad — Household Moving Marketplace",
  description:
    "The moving industry community that keeps deals on-platform — from bulletin board to booked load.",
};

// Root layout is the HTML shell only.
// Navbar/Footer live in (marketing)/layout.tsx so auth pages get a bare chrome.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-neutral-900">
        <DateInputClickFix />
        {/* One browser per account: signs this one out after a login elsewhere */}
        <SessionWatcher />
        <NotificationProvider>
          {children}
        </NotificationProvider>
      </body>
    </html>
  );
}
