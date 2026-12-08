import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { CLERK_ENABLED } from "@/lib/auth-config";
import "../styles/tokens.css";
import "../styles/portal.css";
import "../styles/grow.css";
import "../styles/couples.css";

// Fonts load from Google Fonts at runtime (next/font needs build-time access to Google, which this sandbox blocks).
export const metadata: Metadata = {
  title: "timaci.pro Portal",
  description: "Coach portal: The Timaci Method and Grow Your Practice",
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#FF6B12",
    colorForeground: "#24101F",
    colorBackground: "#FFFFFF",
    fontFamily: '"DM Sans", system-ui, sans-serif',
    borderRadius: "12px",
  },
  // Small text links use the darker orange (5.47:1 on white); buttons keep the brand orange.
  elements: {
    footerActionLink: { color: "#B84300" },
    formFieldAction: { color: "#B84300" },
    formResendCodeLink: { color: "#B84300" },
    identityPreviewEditButton: { color: "#B84300" },
    alternativeMethodsBlockButton: { color: "#24101F" },
  },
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
      <body>
        {/* Sign-out goes straight to /sign-in (not "/", which bounces through the proxy and the
            role redirect), and the URLs are explicit so they don't depend on deploy env vars. */}
        {CLERK_ENABLED ? (
          <ClerkProvider appearance={clerkAppearance} signInUrl="/sign-in" signUpUrl="/sign-up" afterSignOutUrl="/sign-in">
            {children}
          </ClerkProvider>
        ) : children}
      </body>
    </html>
  );
}
