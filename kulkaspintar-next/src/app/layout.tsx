import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "KulkasPintar AI - Smart Fridge Inventory & Recipe Generator",
  description: "Reduce food waste. Track inventory. Cook smarter.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex flex-col overflow-hidden bg-[#FAF9F5] text-slate-850">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}