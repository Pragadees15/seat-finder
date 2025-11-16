import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SRM Exam Seat Finder",
    template: "%s | SRM Exam Seat Finder",
  },
  description: "Quickly find your SRM exam venue, room and seat by registration number and date. Get instant access to your exam seat allocation from the official SRM portal.",
  keywords: ["SRM", "exam", "seat finder", "SRMIST", "seat allocation", "exam hall", "venue", "room number"],
  authors: [{ name: "SRM Exam Seat Finder" }],
  creator: "SRM Exam Seat Finder",
  publisher: "SRM Exam Seat Finder",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://seat-finder-react.vercel.app"),
  applicationName: "SRM Exam Seat Finder",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/chair.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [
      { url: "/chair.svg", sizes: "180x180", type: "image/svg+xml" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#0EA5E9",
      },
    ],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SRM Seat Finder",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "SRM Exam Seat Finder",
    title: "SRM Exam Seat Finder - Find Your Exam Seat Instantly",
    description: "Find your SRM exam venue, room and seat in seconds. Enter your registration number and exam date to get instant access to your seat allocation.",
    images: [
      {
        url: "/chair.svg",
        width: 1200,
        height: 630,
        alt: "SRM Exam Seat Finder",
        type: "image/svg+xml",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SRM Exam Seat Finder - Find Your Exam Seat Instantly",
    description: "Find your SRM exam venue, room and seat in seconds. Get instant access to your exam seat allocation.",
    images: ["/chair.svg"],
    creator: "@srmseatfinder",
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
    // Add your verification codes here if needed
    // google: "your-google-verification-code",
    // yandex: "your-yandex-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
