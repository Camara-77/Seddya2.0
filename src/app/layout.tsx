import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Seddya — Thermos et bouteilles isothermes à Dakar", template: "%s · Seddya" },
  description: "Thermos, bouteilles et tasses isothermes livrés à Dakar. Commande simple sur WhatsApp, par téléphone ou en ligne.",
};

export const viewport: Viewport = {
  themeColor: "#f8f3ec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
