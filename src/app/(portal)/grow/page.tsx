import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Grow Your Practice" }, { label: "Growth Home" }];

export default function Page() {
  return (<RoleGate allow={["coach", "admin"]} crumbs={crumbs}>
    <ComingSoon draft crumbs={crumbs} eyebrow="Grow Your Practice" title="Growth Home">
      Grow Your Practice is scheduled after the Method screens.
    </ComingSoon>
  </RoleGate>);
}
