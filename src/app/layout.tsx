import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChatPDF - Chat with Documents",
  description: "Upload documents and chat with them using AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}