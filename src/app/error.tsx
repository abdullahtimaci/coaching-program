"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { ErrorRef, StatusPage } from "@/components/StatusPage";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <StatusPage
      standalone
      eyebrow="Something went wrong"
      title="This page didn’t load."
      actions={<button type="button" className="btn btn-p" onClick={() => retry()}>Try again</button>}
    >
      <p>Your saved work is safe. Try again, and if it keeps happening, send us the reference below.</p>
      <ErrorRef error={error} />
    </StatusPage>
  );
}
