import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";
import { SPLASH_SEEN_SCRIPT } from "@/lib/splash";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata = {
  title: "BoksiLoki",
  description: "AI-WOD-generaattori, treenilogi ja kehitysraportit CrossFit-urheilijoille",
  manifest: "/manifest.json?v=2",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png?v=2", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: { url: "/icons/apple-touch-icon.png?v=2", sizes: "180x180" },
  },
};

export const viewport = {
  themeColor: "#F2EFE8",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: splash-skripti voi lisätä <html>-elementille luokan ennen hydraatiota
    <html lang="fi" className={`${barlow.variable} ${barlowCondensed.variable}`} suppressHydrationWarning>
      <head>
        {/* Piilottaa splashin jo ennen ensimmäistä piirtoa, jos se on nähty tässä istunnossa. */}
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SEEN_SCRIPT }} />
      </head>
      <body>
        {children}
        <SplashScreen />
      </body>
    </html>
  );
}
