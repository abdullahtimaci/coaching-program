import { ComingSoon } from "@/components/ui";
import { RoleGate } from "@/components/role";

const crumbs = [{ label: "Grow Your Practice" }, { label: "Profile & Packages" }];

export default function Page() {
  return (<RoleGate allow={["coach", "admin"]} crumbs={crumbs}>
    <ComingSoon draft crumbs={crumbs} eyebrow="Grow Your Practice" title="Profile & Packages">
      Profile builder and package price settings. On hold: pricing and payments wait for Anna&apos;s open decisions.
    </ComingSoon>
  </RoleGate>);
}
