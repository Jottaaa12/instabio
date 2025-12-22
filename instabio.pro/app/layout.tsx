import type { Metadata } from "next";
import { Outfit, Playfair_Display, Space_Mono, Inter, DM_Sans, PT_Serif, Cinzel, Fira_Code, Press_Start_2P, Oswald, Dancing_Script } from "next/font/google";
import "./globals.css";
import { Providers } from "../lib/providers";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-mono", display: "swap" });

// New Fonts
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const ptSerif = PT_Serif({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-pt-serif", display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", display: "swap" });
const firaCode = Fira_Code({ subsets: ["latin"], variable: "--font-fira-code", display: "swap" });
const pressStart = Press_Start_2P({ weight: ["400"], subsets: ["latin"], variable: "--font-press-start", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing", display: "swap" });

export const metadata: Metadata = {
  title: "InstaBio Pro | Seu Link na Bio Profissional",
  description: "Crie trees de links personalizadas, profissionais e de alta conversão em segundos.",
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} ${playfair.variable} ${spaceMono.variable} ${inter.variable} ${dmSans.variable} ${ptSerif.variable} ${cinzel.variable} ${firaCode.variable} ${pressStart.variable} ${oswald.variable} ${dancing.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-white">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
