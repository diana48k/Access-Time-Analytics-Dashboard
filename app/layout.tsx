import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Access-Time Analytics",
  description: "Interactive operations dashboard powered by Google Sheets",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
