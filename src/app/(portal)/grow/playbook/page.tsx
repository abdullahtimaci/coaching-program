import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Grow Your Practice" }, { label: "Playbook" }];

export default function Page() {
  return (<RoleGate crumbs={crumbs}>
    <ComingSoon draft crumbs={crumbs} eyebrow="Grow Your Practice" title="Playbook">
      12 lessons in 5 modules.
    </ComingSoon>
  </RoleGate>);
}
