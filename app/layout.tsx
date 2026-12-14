import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@/styles/globals.css";
import Providers from "@/components/layout/Providers";
import Nav from "@/components/layout/Nav";
import SvgDefs from "@/components/layout/SvgDefs";
import Cursor from "@/components/ui/Cursor";
import UniverseCanvas from "@/components/3d/UniverseCanvas";
import { SITE, SITE_URL, asset } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: SITE.title, template: `%s — ${SITE.name}` },
  description: SITE.description,
  keywords: SITE.keywords,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  alternates: { canonical: "./" },
  icons: { icon: [{ url: asset("/favicon.svg"), type: "image/svg+xml" }], apple: asset("/apple-touch-icon.png") },
  openGraph: {
    type: "website",
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.brand,
    url: `${SITE_URL}/`,
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Marlo — The Digital Universe" }],
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, images: [`${SITE_URL}/og.png`] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F8F9FA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SvgDefs />
        <UniverseCanvas />
        <div className="cursor-light" aria-hidden="true" />
        <Providers>
          <Nav />
          {children}
        </Providers>
        <Cursor />
      </body>
    </html>
  );
}
