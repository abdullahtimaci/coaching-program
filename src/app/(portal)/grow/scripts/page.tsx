import { ScriptLibrary } from "@/components/grow/ScriptLibrary";
import { RoleGate } from "@/components/role";
import { TopBar } from "@/components/ui";

const crumbs = [{ label: "Grow Your Practice", href: "/grow" }, { label: "Script Library" }];

export default function ScriptsPage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <ScriptLibrary />
      </div>
    </RoleGate>
  );
}
