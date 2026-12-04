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
          <b>No payments.</b> Build your directory profile and set package prices inside the licensed ranges. Edits save as a
          draft; publishing records the version timaci.pro shows. The live directory connection and payments wait on
          Timaci&apos;s pricing decisions.
        </div>
        <ProfileBuilder />
      </div>
    </RoleGate>
  );
}
