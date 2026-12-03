import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcomPulse — Multi-Tenant E-Commerce Analytics",
  description:
    "Multi-tenant SaaS analytics platform for Algerian e-commerce businesses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
