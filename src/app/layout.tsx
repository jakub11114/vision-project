import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { StudyProvider } from "@/context/StudyContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VISION — Materiały i notatki ze studiów",
  description:
    "Minimalistyczna aplikacja do porządkowania przedmiotów i notatek ze studiów.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070709",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={`${plusJakartaSans.variable} dark`}>
      <body className="min-h-dvh bg-[#070709] font-sans text-zinc-100 antialiased selection:bg-red-600 selection:text-amber-100">
        <StudyProvider>{children}</StudyProvider>
      </body>
    </html>
  );
}
