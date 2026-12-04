import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Admin" }];

export default function Page() {
  return (<RoleGate allow={["admin"]} crumbs={crumbs}>
    <ComingSoon crumbs={crumbs} eyebrow="Admin" title="Admin overview">
      Placeholder for admin tools (coach accounts, licenses, content). Scope to be confirmed.
    </ComingSoon>
  </RoleGate>);
}
