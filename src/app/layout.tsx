import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans-condensed/500.css";
import "@fontsource/ibm-plex-sans-condensed/600.css";
import "@fontsource/ibm-plex-sans-condensed/700.css";
import "./globals.css";
import Link from "next/link";
import Nav from "@/components/Nav";
import PageExtras from "@/components/PageExtras";
import { Mark } from "@/components/visual/Mark";

const DESC = "An engagement-style analysis of the EU Carbon Border Adjustment Mechanism for Indian steel, aluminium and cement: exposure, levers, policy and a roadmap.";
const AUTHORS = [{ name: "Shreshtha", url: "https://github.com/nightraven4545" }, { name: "DogInfantry", url: "https://github.com/DogInfantry" }];
export const metadata: Metadata = {
  metadataBase: new URL("https://cbam-india.vercel.app"),
  title: { default: "CBAM India: what Europe's carbon border costs Indian industry", template: "%s · CBAM India" },
  description: DESC,
  alternates: { canonical: "./" }, // each page names itself; "/" would name the home page everywhere
  openGraph: { type: "website", siteName: "CBAM India", url: "./", description: DESC },
  twitter: { card: "summary_large_image", description: DESC },
  authors: AUTHORS,
  keywords: ["CBAM", "CBAM India", "carbon border adjustment mechanism", "Indian steel", "CBAM default values", "CBAM cost", "EU ETS", "CCTS", "Article 9", "green steel", "aluminium", "cement"],
};

// Structured data for search engines and AI assistants: the site and the report it publishes.
const LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": "https://cbam-india.vercel.app/#site", url: "https://cbam-india.vercel.app", name: "CBAM India", inLanguage: "en" },
    {
      "@type": "Report", "@id": "https://cbam-india.vercel.app/#report", url: "https://cbam-india.vercel.app",
      name: "CBAM India: what Europe's carbon border costs Indian steel, aluminium and cement",
      description: DESC, datePublished: "2026-10-31", dateModified: "2026-12-26", inLanguage: "en", isPartOf: { "@id": "https://cbam-india.vercel.app/#site" },
      author: AUTHORS.map((a) => ({ "@type": "Person", ...a })),
      about: ["EU Carbon Border Adjustment Mechanism", "CBAM", "Indian steel industry", "carbon pricing", "Article 9 CBAM", "CCTS India", "green steel"],
      keywords: "CBAM India, carbon border adjustment mechanism, Indian steel exports, CBAM default values India, CBAM cost calculator, EU ETS, CCTS, Article 9, green steel taxonomy, decarbonisation",
      spatialCoverage: ["India", "European Union"], temporalCoverage: "2026/2034",
    },
  ],
};

const FOOT: [string, [string, string][]][] = [
  ["The analysis", [["Summary", "/"], ["What changed", "/changes"], ["Approach", "/approach"], ["Industry", "/industry"], ["Model", "/model"], ["Roadmap", "/roadmap"], ["Carbon Desk", "/desk"]]],
  ["Deep dives", [["Policy & MSMEs", "/policy"], ["ESG & carbon", "/esg"], ["Case study", "/case-study"], ["Methodology", "/methodology"], ["Sources", "/sources"]]],
  ["Downloads", [["Excel model", "/cbam-india-model.xlsx"], ["One-page PDF", "/CBAM-India-one-pager.pdf"], ["What changed, two pages", "/CBAM-India-what-changed.pdf"], ["Data (CSV)", "/data/india-cbam.csv"], ["Presentation deck", "/deck"]]],
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply a saved light/dark choice before first paint (no flash). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}" }} />
      </head>
      <body className="antialiased min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-bg">Skip to content</a>
        <Nav />
        <main id="main" className="mx-auto max-w-[1240px] px-4 py-8 sm:py-10">{children}<PageExtras /></main>
        <footer className="on-dark bg-masthead text-on-dark-2 print:hidden">
          <div className="mx-auto max-w-[1240px] px-4 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] text-sm">
            <div>
              <p className="flex items-center gap-2.5 font-cond text-lg font-semibold text-on-dark"><Mark size={28} />CBAM India</p>
              <p className="mt-2 max-w-[42ch]">What Europe&apos;s carbon border costs Indian steel, aluminium and cement, and what to do about it. Prepared by Shreshtha and DogInfantry. First published 31 Oct 2026; January 2027 edition.</p>
              <a href="https://github.com/nightraven4545/cbam-india" className="inline-block mt-3 text-on-dark underline underline-offset-2">Source code on GitHub</a>
            </div>
            {FOOT.map(([title, links]) => (
              <div key={title}>
                <p className="text-xs uppercase tracking-wide text-on-dark-2 mb-2">{title}</p>
                <ul className="space-y-1.5">
                  {links.map(([label, href]) => <li key={href}>{/\.(xlsx|pdf|csv)$/.test(href) ? <a href={href} download className="text-on-dark hover:underline">{label}</a> : <Link href={href} className="text-on-dark hover:underline">{label}</Link>}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mx-auto max-w-[1240px] px-4 pb-8 text-xs border-t border-white/10 pt-4">
            Producer inputs are graded A–E for confidence; grade D values are analyst estimates, not company disclosures. Company logos are trademarks of their owners, used for identification only. Not investment advice.
          </p>
        </footer>
      </body>
    </html>
  );
}
