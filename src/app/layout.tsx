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
  title: "Studia — Materiały i notatki",
  description:
    "Minimalistyczna aplikacja do porządkowania przedmiotów i notatek ze studiów.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafafa",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={plusJakartaSans.variable}>
      <body className="min-h-dvh bg-neutral-50 font-sans text-neutral-900 antialiased selection:bg-neutral-900 selection:text-white">
        <StudyProvider>{children}</StudyProvider>
      </body>
    </html>
  );
}
