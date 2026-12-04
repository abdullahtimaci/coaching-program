import { LeadsBoard } from "@/components/grow/LeadsBoard";
import { RoleGate } from "@/components/role";
import { DraftNote, TopBar } from "@/components/ui";

const crumbs = [{ label: "Grow Your Practice", href: "/grow" }, { label: "Leads" }];

export default function LeadsPage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <DraftNote />
        <div className="note">
          <b>Sample pipeline.</b> GoHighLevel is the system of record for leads. Until it is connected, these are sample
          leads and any moves you make are saved in this browser only.
        </div>
        <LeadsBoard />
      </div>
    </RoleGate>
  );
}
