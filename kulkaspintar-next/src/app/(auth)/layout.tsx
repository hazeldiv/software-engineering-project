import { Providers } from "@/components/providers";

export const metadata = {
  title: "KulkasPintar AI - Smart Fridge Inventory & Recipe Generator",
  description: "Reduce food waste. Track inventory. Cook smarter.",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}