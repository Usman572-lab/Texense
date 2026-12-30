import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import type { Metadata } from "next";
import { Header, Footer } from "@/components/Chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Texense — Digital systems engineering", template: "%s | Texense" },
  description: "Explore the Texense digital engineering studio concept, its proposed capabilities and systems in motion.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a><Header/>{children}<Footer/></body></html>;
}
