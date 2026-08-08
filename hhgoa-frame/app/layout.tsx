import type { Metadata, Viewport } from "next";
import { Fraunces, Space_Mono, Mukta } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["500", "700", "800"],
  variable: "--font-mukta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HH Goa 2026 — Frame Generator",
  description:
    "Frame your builder energy. Upload a photo, get your official HH Goa 2026 profile frame in seconds, and ship it to X with #FrameInGoa.",
  openGraph: {
    title: "HH Goa 2026 — Frame Generator",
    description:
      "Frame your builder energy for HH Goa 2026. Upload, download, share with #FrameInGoa.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B4D34",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${spaceMono.variable} ${mukta.variable}`}>
      <body className="bg-hh-green text-hh-cream font-mono antialiased">
        {children}
      </body>
    </html>
  );
}
