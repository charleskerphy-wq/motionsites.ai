import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Derilum — AI website studio", description: "Turn a clear idea into a remarkable website with Derilum." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
