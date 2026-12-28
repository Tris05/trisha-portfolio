import type { Metadata } from "next";
import "./globals.css";
import RouteMotion from "@/components/RouteMotion";
export const metadata: Metadata = { title: "Trisha Nadar — Computer Engineering & AI", description: "Portfolio of Trisha Nadar" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body><RouteMotion>{children}</RouteMotion></body></html>; }
