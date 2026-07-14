import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChemTranslate",
  description: "Translate, balance, and explain chemistry equations instantly."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
