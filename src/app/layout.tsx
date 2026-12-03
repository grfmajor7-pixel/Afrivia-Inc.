import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AFRIVIA INC. - Building Beyond Boundaries",
  description: "AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society.",
  keywords: ["AFRIVIA", "Africa", "Monrovia", "Healthcare", "Technology", "Innovation", "Ventures"],
  authors: [{ name: "AFRIVIA INC." }],
  creator: "AFRIVIA INC.",
  publisher: "AFRIVIA INC.",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://afrivia.com",
    title: "AFRIVIA INC. - Building Beyond Boundaries",
    description: "AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society.",
    siteName: "AFRIVIA INC.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AFRIVIA INC. - Building Beyond Boundaries",
    description: "AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society.",
    creator: "@afrivia",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </TooltipProvider>
      </body>
    </html>
  );
}
