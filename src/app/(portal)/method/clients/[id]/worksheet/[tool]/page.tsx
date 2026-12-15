import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintButton } from "@/components/PrintButton";
import { TopBar } from "@/components/ui";
import { Worksheet } from "@/components/Worksheet";
import { getDb } from "@/db";
import { clientAnswers, getClient } from "@/lib/clients-repo";
import { getViewer, isLive } from "@/lib/live";
import { TOOLS, toolById } from "@/lib/tools";
import { EMPTY_ANSWERS, sanitize } from "@/lib/worksheet";

type Props = { params: Promise<{ id: string; tool: string }> };

export function generateStaticParams() {
  return [{ id: "c1", tool: "drit" }];
}

/** A coach reads one of their client's worksheets (read-only). Live mode only. */
export default function ClientWorksheetPage({ params }: Props) {
  if (!isLive()) notFound();
  return (
    <Suspense fallback={<TopBar crumbs={[{ label: "Clients", href: "/method/clients" }]} />}>
      <Loaded params={params} />
    </Suspense>
  );
}

async function Loaded({ params }: Props) {
  const { id, tool: toolId } = await params;
  const tool = toolById(toolId);
  const v = await getViewer();
  const db = getDb();
  const row = tool && v && (await getClient(db, v, id));
  if (!tool || !v || !row) notFound();
  const saved = (await clientAnswers(db, v, id))[tool.id];
  return (
    <>
      <TopBar
        crumbs={[{ label: "Clients", href: "/method/clients" }, { label: row.name, href: `/method/clients/${row.id}` }, { label: tool.name }]}
        right={<PrintButton />}
      />
      <Worksheet tool={tool} index={TOOLS.indexOf(tool)} mode="view" initial={saved ? sanitize(tool, saved) : EMPTY_ANSWERS} viewingName={row.name} />
    </>
  );
}
