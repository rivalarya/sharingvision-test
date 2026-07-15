import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blog CMS",
  description: "Simple blog admin and preview built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
