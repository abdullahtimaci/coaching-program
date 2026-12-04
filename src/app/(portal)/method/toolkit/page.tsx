import { ComingSoon } from "@/components/ui";

const crumbs = [{ label: "Client Toolkit" }];

// Open to all roles: clients will fill in these worksheets themselves.
export default function Page() {
  return (
    <ComingSoon crumbs={crumbs} eyebrow="Phase 2" title="Client Toolkit">
      The 8 interactive worksheets (DRiT, Natural Gifts, Top 5, Qualities, Time Frame, Kiskii, Rencya, Ready / Believer). Answers will be stored only in the portal database, never in GoHighLevel.
    </ComingSoon>
  );
}
