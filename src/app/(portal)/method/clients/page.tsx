import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Clients" }];

export default function Page() {
  return (<RoleGate allow={["coach", "admin"]} crumbs={crumbs}>
    <ComingSoon crumbs={crumbs} eyebrow="Phase 2" title="Clients">
      Client table and client profiles (Timaci Profile, worksheet status) are next.
    </ComingSoon>
  </RoleGate>);
}
