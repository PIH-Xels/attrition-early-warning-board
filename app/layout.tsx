import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Provider } from "@/components/Store";
import Shell from "@/components/Shell";
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700", "800"] });
export const metadata: Metadata = { title: "Attrition Early-Warning Board · Pih-xels", description: "See who may leave, why, and what it costs. Act before the resignation." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#16305c" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className={jakarta.variable}><Provider><Shell>{children}</Shell></Provider></body></html>);
}
