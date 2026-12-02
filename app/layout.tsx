import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Balangan Luxury Glamping & Wellness | Bali",
  description:
    "A hidden tropical glamping retreat on Bali's Bukit with luxury tents, an infinity pool and hill views. Book direct on WhatsApp and save.",
  metadataBase: new URL("https://balanganluxuryglamping.com"),
  openGraph: {
    title: "Balangan Luxury Glamping & Wellness",
    description: "Your own hidden corner of Bali.",
    images: ["/images/og.jpg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
