import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import "./globals.css";

const alexandria = Alexandria({ subsets: ["arabic", "latin"], variable: "--font-alexandria", display: "swap" });
export const metadata: Metadata = { title: "University Sports Club | Find Your Seat", description: "Your place in a bigger story. Discover your committee, find your seat, and open your university sports club membership for 2026/2027." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ar" dir="rtl" className={alexandria.variable}><body>{children}</body></html>; }

