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
  title: "SRM Seat Finder",
  description: "Quickly find your SRM exam venue, room and seat by registration number and date.",
  metadataBase: new URL("https://seat-finder-react.vercel.app"),
  applicationName: "SRM Seat Finder",
  icons: [
    { rel: "icon", url: "/favicon.ico" },
    { rel: "apple-touch-icon", url: "/chair.svg" },
  ],
  openGraph: {
    title: "SRM Seat Finder",
    description: "Find your SRM exam venue, room and seat in seconds.",
    url: "/",
    siteName: "SRM Seat Finder",
    images: [
      {
        url: "/chair.svg",
        width: 1200,
        height: 630,
        alt: "SRM Seat Finder",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SRM Seat Finder",
    description: "Find your SRM exam venue, room and seat in seconds.",
    images: ["/chair.svg"],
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
