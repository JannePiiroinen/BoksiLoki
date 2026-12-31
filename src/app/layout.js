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
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/favicon-32.png",
    apple: "/icons/apple-touch-icon.png",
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
