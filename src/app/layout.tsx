import type { Metadata } from "next";
import "../styles/tokens.css";
import "../styles/portal.css";

// Fonts load from Google Fonts at runtime (next/font needs build-time access to Google, which this sandbox blocks).
export const metadata: Metadata = {
  title: "timaci.pro Portal",
  description: "Coach portal: The Timaci Method and Grow Your Practice",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&family=Nunito:wght@700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
