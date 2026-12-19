import type { Metadata, Viewport } from "next";
import { Manrope, Pixelify_Sans, Space_Grotesk } from "next/font/google";
import { StudyProvider } from "@/context/StudyContext";
import { PixelStarfield } from "@/components/PixelStarfield";
import { FlyingDoom } from "@/components/FlyingDoom";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const pixelifySans = Pixelify_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixelify",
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
  themeColor: "#060807",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pl"
      className={`${manrope.variable} ${spaceGrotesk.variable} ${pixelifySans.variable} dark`}
    >
      <body className="min-h-dvh bg-[#060807] font-sans text-zinc-100 antialiased selection:bg-emerald-600 selection:text-emerald-50">
        <StudyProvider>
          <PixelStarfield />
          <FlyingDoom />
          <div className="relative z-10">{children}</div>
        </StudyProvider>
      </body>
    </html>
  );
}
