import type { Metadata } from "next";
import "./globals.css";
import "aricons/aricons.css";

export const metadata: Metadata = {
  title: {
    default: "aricons — Modern Icon Library",
    template: "%s | aricons"
  },
  description:
    "A modern icon font library for developers. Lightweight, customizable and easy to use.",
  applicationName: "aricons"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* <link rel="stylesheet" href="/aricons/aricons.css" /> */}
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet"></link>
      </head>
      <body>{children}</body>
    </html>
  );
}