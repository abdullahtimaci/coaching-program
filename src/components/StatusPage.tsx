import Link from "next/link";
import { ProLogo } from "./ProLogo";
import { Eyebrow } from "./ui";

/**
 * Shared layout for "page not found" and "something went wrong".
 * `standalone` centers a card with the logo (no sidebar); otherwise it sits in the portal's main column.
 */
export function StatusPage({
  eyebrow, title, children, actions, standalone,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  standalone?: boolean;
}) {
  const body = (
    <div className="st-card">
      {standalone && <ProLogo className="st-logo" />}
      <Eyebrow orange>{eyebrow}</Eyebrow>
      <h1 className="st-h">{title}</h1>
      <div className="st-p">{children}</div>
      <div className="st-act">
        {actions}
        <Link className="btn btn-g" href="/">Go to the portal home</Link>
      </div>
    </div>
  );
  return standalone ? <main className="st-wrap">{body}</main> : <div className="pg-in st-in">{body}</div>;
}

/** Short reference shown on error pages so a coach can quote it; matches the server log entry. */
export function ErrorRef({ error }: { error: unknown }) {
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";
  return digest ? <p className="st-ref">Reference: <span className="mono">{digest}</span></p> : null;
}
