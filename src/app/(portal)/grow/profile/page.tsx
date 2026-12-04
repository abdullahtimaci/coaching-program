import { ProfileBuilder } from "@/components/grow/ProfileBuilder";
import { RoleGate } from "@/components/role";
import { DraftNote, TopBar } from "@/components/ui";

const crumbs = [{ label: "Grow Your Practice", href: "/grow" }, { label: "Profile & Packages" }];

export default function ProfilePage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <DraftNote />
        <div className="note">
          <b>Not published, no payments.</b> This builds your directory profile and sets your package prices inside the
          licensed ranges. Publishing to timaci.pro and taking payments wait on Timaci&apos;s pricing decisions.
        </div>
        <ProfileBuilder />
      </div>
    </RoleGate>
  );
}
