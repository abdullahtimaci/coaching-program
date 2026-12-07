import { StatusPage } from "@/components/StatusPage";
import { TopBar } from "@/components/ui";

// Shown inside the portal shell when a page calls notFound() (e.g. an unknown lesson or a client
// that isn't on this coach's roster).
export default function PortalNotFound() {
  return (
    <>
      <TopBar crumbs={[{ label: "Not found" }]} />
      <StatusPage eyebrow="404 · Not found" title="We can’t find that page.">
        <p>It may have moved, or it isn&apos;t available on your account. Use the menu to find what you need.</p>
      </StatusPage>
    </>
  );
}
