import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Grow Your Practice" }, { label: "Leads" }];

export default function Page() {
  return (<RoleGate allow={["coach", "admin"]} crumbs={crumbs}>
    <ComingSoon draft crumbs={crumbs} eyebrow="Grow Your Practice" title="Leads">
      Four-column lead pipeline with drag and drop and a detail drawer.
    </ComingSoon>
  </RoleGate>);
}
