import type { Metadata } from "next";
import { HushProvider } from "@/context/HushContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hush — Calm Blue & White Private Messaging",
  description:
    "A privacy-first messaging, voice, video, and group call platform with custom chat wallpapers, silent pings, scheduled send, ephemeral rooms, and inline interactive tools.",
  icons: {
    icon: "/hush-icon.png",
    apple: "/hush-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#F0F5FF] font-sans text-slate-900 antialiased">
        <HushProvider>{children}</HushProvider>
      </body>
    </html>
  );
}
