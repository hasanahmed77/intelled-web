import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { NavbarClient } from "@/shared/layout/navbar";
import { Footer } from "@/shared/layout/footer";
import { getUser, isAdminEmail } from "@/features/auth/server";
import { ReferralCapture } from "@/features/billing/components/referral-capture";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://intelled.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "intellED",
  title: "intellED",
  description: "Master every O and A Level topic with guided practice, marked to the official mark scheme the moment you submit.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "intellED",
    title: "intellED",
    description: "Master every O and A Level topic with guided practice, marked to the official mark scheme the moment you submit."
  },
  twitter: {
    card: "summary",
    title: "intellED",
    description: "Master every O and A Level topic with guided practice, marked to the official mark scheme the moment you submit."
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" }
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png"
  }
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  const isAdmin = isAdminEmail(user?.email);
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "intellED",
    alternateName: "intelled.org",
    url: siteUrl
  };

  return (
    <html lang="en">
      <body>
        <Script
          id="website-jsonld"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Script id="mathjax-config" strategy="beforeInteractive">
          {`window.MathJax = {
            tex: {
              inlineMath: [['\\\\(', '\\\\)']],
              displayMath: [['\\\\[', '\\\\]']]
            },
            chtml: {
              scale: 1,
              displayOverflow: 'linebreak',
              linebreaks: {
                automatic: true,
                width: 'container'
              }
            },
            options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] },
            startup: { typeset: false }
          };`}
        </Script>
        <Script
          id="mathjax-lib"
          src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"
          strategy="afterInteractive"
        />
        <Script
          id="mathlive-lib"
          src="https://cdn.jsdelivr.net/npm/mathlive@0.111.4"
          strategy="afterInteractive"
        />
        <div className="flex min-h-screen flex-col bg-grid">
          <div className="relative z-10 flex min-h-screen flex-col">
            <ReferralCapture />
            <NavbarClient isAdmin={isAdmin} renderedFor={user?.email ?? null} />
            <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-0 pt-0">
              {children}
            </main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
