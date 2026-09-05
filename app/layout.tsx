import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import FloatingHelp from "@/components/FloatingHelp";

const display = Archivo({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Zoe Stream — IPTV live, VOD et séries sur tous vos écrans",
  description:
    "Zoe Stream diffuse vos chaînes en direct, vos films et séries sur Smart TV, mobile et box. Abonnement simple, sans engagement.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <LanguageProvider>
          {children}
          <FloatingHelp />
        </LanguageProvider>
      </body>
    </html>
  );
}
