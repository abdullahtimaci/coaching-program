"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { ErrorRef, StatusPage } from "@/components/StatusPage";
import { TopBar } from "@/components/ui";

// Keeps the sidebar visible so a coach can move on to another page.
export default function PortalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <>
      <TopBar crumbs={[{ label: "Error" }]} />
      <StatusPage
        eyebrow="Something went wrong"
        title="This page didn’t load."
        actions={<button type="button" className="btn btn-p" onClick={() => retry()}>Try again</button>}
      >
        <p>Your saved work is safe. Try again, or use the menu to open another page. If it keeps happening, send us the reference below.</p>
        <ErrorRef error={error} />
      </StatusPage>
    </>
  );
}
