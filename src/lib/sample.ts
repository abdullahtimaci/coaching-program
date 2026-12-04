// SAMPLE DATA ONLY (from the design prototype). Replace with the portal database.
// Client names, stats, sessions and license numbers are placeholders.

export type Stage = "Single" | "Dating" | "Couple";

export type SampleClient = {
  id: string;
  name: string;
  initials: string;
  stage: Stage;
  lesson: number;
  status: "Ready" | "Believer";
  /** e.g. "Thu · 10:00" */
  next: string;
  note: string;
};

export const SAMPLE_CLIENTS: SampleClient[] = [
  { id: "c1", name: "Danielle Moreau", initials: "DM", stage: "Single", lesson: 6, status: "Believer", next: "Thu · 10:00", note: "Practicing Kiskii permission step. First real conversation this week." },
  { id: "c2", name: "Marcus Ellery", initials: "ME", stage: "Single", lesson: 11, status: "Believer", next: "Thu · 13:30", note: "Three apps live. Holding the focus rule well." },
  { id: "c3", name: "Priya & Owen Shah", initials: "PS", stage: "Couple", lesson: 17, status: "Believer", next: "Fri · 09:00", note: "Repair conversation went well. Revisit Rencya: Money." },
  { id: "c4", name: "Hannah Lowe", initials: "HL", stage: "Single", lesson: 2, status: "Ready", next: "Fri · 15:00", note: "Struggling to name gifts without minimizing." },
  { id: "c5", name: "Theo Barros", initials: "TB", stage: "Dating", lesson: 14, status: "Believer", next: "Mon · 11:00", note: "Third date Saturday. Observe consistency, not promises." },
];

export const SAMPLE_COACH = {
  name: "Anna Goodwin",
  initials: "AG",
  title: "Founder · Master Coach",
  firstName: "Anna",
  license: { no: "TL-2026-0148", issued: "Jul 2026", level: "II · Matchmaker", renewalDays: 214, progress: 0.72, casesLogged: 7, casesRequired: 10 },
};

/** The client the "client" demo role signs in as. */
export const SAMPLE_CLIENT_USER = SAMPLE_CLIENTS[0];

export const SAMPLE_ADMIN = { name: "Timaci Admin", initials: "TA", title: "Platform admin" };
