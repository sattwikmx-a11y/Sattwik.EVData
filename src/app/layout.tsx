import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hostelhub AI - AI-Powered Hostel Management System by Sattwik",
  description: "Hostelhub AI is a premium, SaaS-ready Hostel Management System featuring role-based portals, AI gate verification, smart analytics, and complaint intelligence.",
  keywords: "hostel management, AI face recognition, crowd alerts, gate pass management, student housing portal, SaaS portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-background text-foreground antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
