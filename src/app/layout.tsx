import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { GameProvider } from "@/context/GameContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ege'yi Keşfet | Ege Üniversitesi Bornova Kampüsü Hazine Avı",
  description:
    "Ege Üniversitesi Bornova Kampüsü'nde 12 aylık interaktif hazine avı. Bilmeceleri çöz, kampüs noktalarını keşfet, QR görevlerini tamamla, rozet ve Ege Puan kazan!",
  manifest: "/manifest.json",
  applicationName: "Ege'yi Keşfet",
  keywords: [
    "Ege Üniversitesi",
    "Bornova Kampüsü",
    "Ege'yi Keşfet",
    "Kampüs Hazine Avı",
    "Ege 360",
    "Öğrenci Pasaportu",
  ],
  authors: [{ name: "Ege Üniversitesi" }],
  icons: {
    icon: "/icons/ege-kesfet-logo.svg",
    apple: "/icons/ege-kesfet-logo.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ege'yi Keşfet",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0EA5E9" },
    { media: "(prefers-color-scheme: dark)", color: "#07111F" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var raw = localStorage.getItem("ege_kesfet_app_settings_v1");
    var parsed = raw ? JSON.parse(raw) : null;
    var theme = parsed && parsed.theme === "dark" ? "dark" : "light";
    var reduced = parsed && typeof parsed.reducedMotion === "boolean" ? String(parsed.reducedMotion) : "false";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.reducedMotion = reduced;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="min-h-dvh bg-[#F6FBFF] font-sans text-slate-800 antialiased transition-colors duration-200 dark:bg-[#07111F] dark:text-slate-100"
        suppressHydrationWarning
      >
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
