import type { Metadata } from "next";
import { StatusPage } from "@/components/StatusPage";

export const metadata: Metadata = { title: "Page not found · timaci.pro Portal" };

export default function NotFound() {
  return (
    <StatusPage standalone eyebrow="404 · Not found" title="We can’t find that page.">
      <p>The link may be old or mistyped, or the page may have moved.</p>
    </StatusPage>
  );
}
