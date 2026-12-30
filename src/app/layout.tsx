import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-serif", weight: "400", style: ["normal", "italic"] });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "SOFT", "WONK"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500", "600"] });

const SITE = "https://portfolio-murex-eta-90.vercel.app";
const DESC = "Gurkamalpreet Singh — software engineer from Punjab, India. B.E. CSE Cloud Computing, Chandigarh University 2026. Full-stack and cloud products, shipped live. Open to any tech role.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Gurkamalpreet Singh — Software Engineer",
  description: DESC,
  keywords: ["Gurkamalpreet Singh","software engineer","full-stack developer","cloud computing","React","Next.js","TypeScript","Punjab","India","portfolio"],
  authors: [{ name: "Gurkamalpreet Singh", url: "https://github.com/Gurkamxl" }],
  creator: "Gurkamalpreet Singh",
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: { type: "website", url: SITE, siteName: "Gurkamalpreet Singh — Portfolio",
    title: "Gurkamalpreet Singh — Software Engineer", description: DESC, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: "Gurkamalpreet Singh — Software Engineer", description: DESC },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#171310" };

const PERSON = { "@context": "https://schema.org", "@type": "Person", name: "Gurkamalpreet Singh",
  jobTitle: "Software Engineer", email: "mailto:gurkamal556880@gmail.com", url: SITE,
  address: { "@type": "PostalAddress", addressRegion: "Punjab", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Chandigarh University" },
  sameAs: ["https://github.com/Gurkamxl", "https://www.linkedin.com/in/gurkamal-preet-singh-410b91249"] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${display.variable} ${serif.variable} ${mono.variable}`}>
      <head><style dangerouslySetInnerHTML={{__html:"html,body{background:#1d2021;color:#ebdbb2;margin:0;min-height:100%}"}}/></head>
      <body style={{background:"#1d2021"}}>
        <script dangerouslySetInnerHTML={{ __html: "try{var d=document.documentElement.dataset,f=new URLSearchParams(location.search).has('welcome');d.gsForce=f?'1':'0';d.gsEntered=localStorage.getItem('gs-entered')==='1'?'1':'0';d.gsVisited=localStorage.getItem('gs-terminal-visited')==='1'?'1':'0';d.gsHeroSeen=localStorage.getItem('gs-welcome-hero')==='1'?'1':'0';d.gsReduced=matchMedia('(prefers-reduced-motion: reduce)').matches?'1':'0'}catch(e){}" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
        {children}
      </body>
    </html>
  );
}
