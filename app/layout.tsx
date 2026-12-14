import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import SoundProvider from "@/components/SoundProvider";
import PwaRegister from "@/components/PwaRegister";
import { SITE_NAME, siteUrl } from "@/lib/seo";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"], weight: ["500", "600", "700"] });

const DESC = "Fresh, home-style meals made with love and served with class. Order online from Queenzy's Kitchen for pickup or delivery, and pay with mobile money or card.";
const TITLE = "Queenzy's Kitchen: Made with love, served with class";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: TITLE, template: "%s | Queenzy's Kitchen" },
  description: DESC,
  applicationName: SITE_NAME,
  keywords: ["Queenzy's Kitchen", "Queeny's Kitchen", "queenyskitchen", "order food online", "home-style meals", "restaurant", "food delivery", "pickup", "mobile money", "Ghana"],
  category: "food",
  authors: [{ name: SITE_NAME, url: siteUrl() }],
  creator: SITE_NAME,
  formatDetection: { telephone: true, email: false, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, title: TITLE, description: DESC, url: "/", locale: "en_GH" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Queenzy's Kitchen", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0b4a2f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full">{children}<SoundProvider /><PwaRegister /></body>
    </html>
  );
}
