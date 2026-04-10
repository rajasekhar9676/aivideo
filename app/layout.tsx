import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Video Generator | Create Videos From Text",
  description: "Generate AI videos from text prompts instantly. Modern, fast, no login required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-background text-text">
        {children}
      </body>
    </html>
  );
}
