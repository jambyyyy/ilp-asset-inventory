import "./globals.css"; import { Poppins } from "next/font/google"; import Providers from "@/components/providers";
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });
export const metadata = { title: "IT Asset Inventory | Iligan Light & Power" };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className={`${poppins.variable} font-sans`}><Providers>{children}</Providers></body></html>);
}
