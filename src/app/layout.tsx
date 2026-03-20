import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bulk Whale Copilot",
  description: "Institutional-grade crypto whale tracking and market intelligence",
  keywords: ["crypto", "whale tracking", "trading", "analytics", "hyperliquid"],
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark" />
        <meta name="theme-color" content="#080B10" />
      </head>
      <body className="bg-bg-base text-text-primary font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
