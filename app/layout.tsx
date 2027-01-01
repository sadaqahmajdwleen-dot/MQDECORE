import type { Metadata, Viewport } from "next";
import { Crimson_Pro, Lato } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import MotionProvider from "@/components/motion/MotionProvider";
import ShopRuntime from "@/components/shop/ShopRuntime";
import ChatWidget from "@/components/support/ChatWidget";
import WhatsAppButton from "@/components/support/WhatsAppButton";
import { siteConfig, siteUrl } from "@/lib/site-data";
import "./globals.css";

const bodyFont = Lato({
  weight: ["400", "700"],
  variable: "--font-body",
  subsets: ["latin"],
});

const headingFont = Crimson_Pro({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.name} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

/**
 * `resizes-content`: on mobile the on-screen keyboard shrinks the layout
 * viewport, so bottom-anchored UI (the chat input) stays above it.
 */
export const viewport: Viewport = {
  interactiveWidget: "resizes-content",
  themeColor: "#0b0908",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bodyFont.variable} ${headingFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        {/* Scroll reveals start hidden; show everything when JavaScript is off. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only z-[60] rounded-md bg-gold px-4 py-2 text-sm font-semibold text-on-gold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          <Navbar />
          <ShopRuntime />
          {children}
          <Footer />
          {/* Floating support: WhatsApp bottom-left, AI chat bottom-right (every page). */}
          <WhatsAppButton />
          <ChatWidget />
        </MotionProvider>
      </body>
    </html>
  );
}
