import type { Metadata } from "next";
import { Archivo, Fraunces, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

/* variable Archivo: weight AND width axes drive the kinetic hero name */
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-serif", weight: "400", style: ["normal", "italic"] });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "SOFT", "WONK"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Gurkamalpreet Singh — Software Engineer",
  description: "Portfolio of Gurkamalpreet Singh, software engineer (B.E. CSE, Cloud Computing, 2026) building full-stack and cloud products from India.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${display.variable} ${serif.variable} ${mono.variable}`}>
      <head><style dangerouslySetInnerHTML={{__html:"html,body{background:#1d2021;color:#ebdbb2;margin:0;min-height:100%}"}}/></head>
      <body style={{background:"#1d2021"}}>{children}</body>
    </html>
  );
}
