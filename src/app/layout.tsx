import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { lireContenu } from "@/lib/donnees/source";
import { urlSite } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Titre, description et vérification Google modifiables dans le back-office (Contenu › Référencement Google).
export async function generateMetadata(): Promise<Metadata> {
  const { referencement: r, slides, logo } = await lireContenu();
  const image = slides.find((s) => s.imageUrl && !s.imageUrl.endsWith(".svg"))?.imageUrl ?? logo.url ?? "/logo-seddya.png";
  return {
    metadataBase: new URL(urlSite()),
    title: { default: r.titre, template: "%s · Seddya" },
    description: r.description,
    applicationName: "Seddya",
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: "Seddya", locale: "fr_SN", title: r.titre, description: r.description, url: "/", images: [{ url: image, alt: "Seddya" }] },
    twitter: { card: "summary_large_image", title: r.titre, description: r.description, images: [image] },
    verification: r.googleVerification ? { google: r.googleVerification } : undefined,
    formatDetection: { telephone: false },
  };
}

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
