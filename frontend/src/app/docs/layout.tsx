import type { Metadata } from "next";
import {
  Literata,
  Figtree,
  Noto_Serif_Bengali,
  Hind_Siliguri,
} from "next/font/google";
import "./../globals.css";

const literata = Literata({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-literata",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Whitepaper & Pitch Deck",
  description:
    "Technical architecture, statutory grounding, benchmark metrics, and investor pitch deck for Advotech Copilot (JusticeSphere AI).",
  alternates: {
    canonical: "/docs",
  },
  openGraph: {
    title: "Whitepaper & Pitch Deck | Advotech Copilot",
    description:
      "Technical architecture and pitch deck for Bangladesh's AI-native legal intelligence platform.",
    url: "https://advotech-copilot.vercel.app/docs",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${literata.variable} ${figtree.variable} ${notoSerifBengali.variable} ${hindSiliguri.variable} bg-[#E7E7DD] text-[#1D1D1B] font-sans antialiased selection:bg-[#D9D9CC] selection:text-[#1D1D1B]`}
      style={{ minHeight: "100vh" }}
    >
      {children}
    </div>
  );
}
