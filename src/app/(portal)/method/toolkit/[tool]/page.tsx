import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintButton } from "@/components/PrintButton";
import { TopBar } from "@/components/ui";
import { Worksheet } from "@/components/Worksheet";
import { CLERK_ENABLED } from "@/lib/auth-config";
import { TOOLS, toolById, type Tool } from "@/lib/tools";
import { EMPTY_ANSWERS } from "@/lib/worksheet";
import { loadWorksheet } from "@/lib/worksheet-store";

type Props = { params: Promise<{ tool: string }> };

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = toolById((await params).tool);
  return { title: tool ? `${tool.name} · Client Toolkit · timaci.pro` : "Worksheet not found" };
}

export default async function WorksheetPage({ params }: Props) {
  const tool = toolById((await params).tool);
  if (!tool) notFound();
  const index = TOOLS.indexOf(tool);
  const top = <TopBar crumbs={[{ label: "Client Toolkit", href: "/method/toolkit" }, { label: tool.name }]} right={<PrintButton />} />;

  // Demo mode: static page, answers saved in the browser.
  if (!CLERK_ENABLED) {
    return <>{top}<Worksheet tool={tool} index={index} mode="local" initial={EMPTY_ANSWERS} /></>;
  }

  // Clerk mode: load this viewer's saved answers on the server.
  return (
    <>
      {top}
      <Suspense fallback={<div className="ws"><p className="muted">Loading your worksheet…</p></div>}>
        <Loaded tool={tool} index={index} />
      </Suspense>
    </>
  );
}

async function Loaded({ tool, index }: { tool: Tool; index: number }) {
  const { mode, initial } = await loadWorksheet(tool);
  return <Worksheet tool={tool} index={index} mode={mode} initial={initial} />;
}
