import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MARCA } from "@/lib/marca";
import AvisoCookies from "@/components/site/AvisoCookies";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Endereço público do site (Railway define RAILWAY_PUBLIC_DOMAIN automaticamente).
const urlDoSite =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(urlDoSite),
  title: MARCA.nome,
  description: MARCA.descricao,
  // Pré-visualização ao compartilhar o link (WhatsApp, Instagram...).
  openGraph: {
    title: `${MARCA.nome} | ${MARCA.slogan}`,
    description: MARCA.descricao,
    siteName: MARCA.nome,
    locale: "pt_BR",
    type: "website",
    images: [{ url: "/marca/barberdeck-compartilhar.png", width: 1200, height: 630 }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <AvisoCookies />
      </body>
    </html>
  );
}
