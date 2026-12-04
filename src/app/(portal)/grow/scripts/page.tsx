import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Grow Your Practice" }, { label: "Script Library" }];

export default function Page() {
  return (<RoleGate crumbs={crumbs}>
    <ComingSoon draft crumbs={crumbs} eyebrow="Grow Your Practice" title="Script Library">
      Copy-ready scripts by category.
    </ComingSoon>
  </RoleGate>);
}
