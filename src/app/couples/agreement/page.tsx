import type { Metadata } from "next";
import { CouplesAgreement } from "@/components/couples/CouplesAgreement";

export const metadata: Metadata = { title: "Our Timaci Agreement · Couples Program" };

export default function AgreementPage() {
  return <CouplesAgreement />;
}
