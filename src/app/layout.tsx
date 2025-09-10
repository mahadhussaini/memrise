import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "@/providers/ReactQueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { SocketProvider } from "@/providers/SocketProvider";
// cleanupBrowserExtensions is handled by the browserExtensionCleanup.ts script
import { HydrationInit } from "@/components/ui/HydrationInit";
import { BrowserExtensionHead } from "@/components/ui/BrowserExtensionHead";
// Import browser extension cleanup script
import "@/lib/browserExtensionCleanup";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Memrise - Learn Languages Together",
  description: "A realtime language learning app with chat, voice practice, and interactive lessons",
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  other: {
    'data-no-browser-extension': 'true',
    'grammarly-disable': 'true',
    'grammarly-shadow-root': 'false',
    'lastpass-disable': 'true',
    '1password-disable': 'true',
    'dashlane-disable': 'true',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <BrowserExtensionHead />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <HydrationInit />
        <ThemeProvider defaultTheme="system">
          <ReactQueryProvider>
            <SocketProvider>
              <div className="min-h-screen flex flex-col">
                {children}
                {/* Mobile navigation spacing */}
                <div className="md:hidden h-16" />
              </div>
            </SocketProvider>
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
