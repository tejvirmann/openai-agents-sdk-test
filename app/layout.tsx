import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agents SDK Test",
  description: "A tiny Vercel-ready OpenAI Agents SDK test project using OpenRouter.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
