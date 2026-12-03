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
      </head>
      <body>{children}</body>
    </html>
  );
}