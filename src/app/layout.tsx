import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Red Thread — Blood Donation, Connected",
  description: "A thoughtful community connecting blood donors with people who need them across Bangladesh.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
