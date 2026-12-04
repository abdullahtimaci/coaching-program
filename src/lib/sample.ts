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
  /** Next session, relative to the real day (0 = today, 1 = tomorrow), 24h time */
  next: { day: 0 | 1; time: string };
  note: string;
};

export const SAMPLE_CLIENTS: SampleClient[] = [
  { id: "c1", name: "Danielle Moreau", initials: "DM", stage: "Single", lesson: 6, status: "Believer", next: { day: 0, time: "10:00" }, note: "Practicing Kiskii permission step. First real conversation this week." },
  { id: "c2", name: "Marcus Ellery", initials: "ME", stage: "Single", lesson: 11, status: "Believer", next: { day: 0, time: "13:30" }, note: "Three apps live. Holding the focus rule well." },
  { id: "c3", name: "Priya & Owen Shah", initials: "PS", stage: "Couple", lesson: 17, status: "Believer", next: { day: 0, time: "09:00" }, note: "Repair conversation went well. Revisit Rencya: Money." },
  { id: "c4", name: "Hannah Lowe", initials: "HL", stage: "Single", lesson: 2, status: "Ready", next: { day: 0, time: "15:00" }, note: "Struggling to name gifts without minimizing." },
  { id: "c5", name: "Theo Barros", initials: "TB", stage: "Dating", lesson: 14, status: "Believer", next: { day: 1, time: "11:00" }, note: "Third date Saturday. Observe consistency, not promises." },
];

export const SAMPLE_COACH = {
  name: "Anna Goodwin",
  initials: "AG",
  title: "Founder · Master Coach",
  firstName: "Anna",
  license: { no: "TL-2026-0148", issued: "Jul 2026", level: "II · Matchmaker", renewalDays: 214, progress: 0.72, casesLogged: 7, casesRequired: 10 },
};

const DAY_WORD = ["Today", "Tomorrow"] as const;
/** "Today · 10:00" */
export const nextShort = (n: SampleClient["next"]) => `${DAY_WORD[n.day]} · ${n.time}`;
/** "today at 10:00" */
export const nextLong = (n: SampleClient["next"]) => `${DAY_WORD[n.day].toLowerCase()} at ${n.time}`;
/** Minutes after midnight, for ordering and picking the next session */
export const nextMinutes = (n: SampleClient["next"]) => { const [h, m] = n.time.split(":").map(Number); return h * 60 + m; };

/**
 * SAMPLE directory-profile copy (from the design prototype). New coaches start with it;
 * the builder labels it "Sample text" until the coach replaces it.
 */
export const SAMPLE_PROFILE_COPY = {
  headline: "Transform your inner beauty into lasting love.",
  niche: "Women dating in midlife who want alignment, not just chemistry.",
  story:
    "As a woman dating in midlife, I know how hard it can be to find genuine love. Through the Timaci Method™, I help clients get clear on what they truly want and recognize alignment beyond chemistry.",
} as const;

/** The client the "client" demo role signs in as. */
export const SAMPLE_CLIENT_USER = SAMPLE_CLIENTS[0];

export const SAMPLE_ADMIN = { name: "Timaci Admin", initials: "TA", title: "Platform admin" };

/** Timaci Profile per sample client (worksheet results). SAMPLE DATA. */
export type SampleProfile = {
  drit: string[];
  top5: string[];
  gifts: string[];
  /** One answer per Time Frame row, in order */
  timeframe: string[];
  tools: Record<string, "done" | "active" | "todo">;
};

export const SAMPLE_PROFILES: Record<string, SampleProfile> = {
  "c1": {
    "drit": [
      "Sends a check-in message during the day",
      "Communicates if busy or unavailable",
      "Speaks with a calm and respectful tone",
      "Gives full attention when speaking",
      "Puts phone away during conversations",
      "Follows through on what they say",
      "Shows consistency day-to-day"
    ],
    "top5": [
      "Trust",
      "Shared vision",
      "Playfulness"
    ],
    "gifts": [
      "Warmth",
      "Honesty",
      "Sense of humor",
      "Loyalty",
      "Emotional intelligence",
      "Dependability",
      "Curiosity",
      "Family-oriented",
      "Positive mindset",
      "Generosity"
    ],
    "timeframe": [
      "3 months",
      "4–6 months",
      "18 months",
      "2 years",
      "Open",
      "Open"
    ],
    "tools": {
      "drit": "done",
      "gifts": "done",
      "top5": "done",
      "qualities": "done",
      "timeframe": "done",
      "kiskii": "active",
      "rencya": "todo",
      "believer": "todo"
    }
  },
  "c2": {
    "drit": [
      "Helps with daily responsibilities",
      "Takes initiative without being asked",
      "Speaks with a calm and respectful tone",
      "Listens without interrupting",
      "Avoids yelling, insults, or dismissiveness",
      "Shows consistency day-to-day"
    ],
    "top5": [
      "Loyalty",
      "Stability",
      "Adventure"
    ],
    "gifts": [],
    "timeframe": [],
    "tools": {
      "drit": "done",
      "gifts": "done",
      "top5": "done",
      "qualities": "done",
      "timeframe": "done",
      "kiskii": "done",
      "rencya": "done",
      "believer": "done"
    }
  },
  "c3": {
    "drit": [],
    "top5": [],
    "gifts": [],
    "timeframe": [],
    "tools": {
      "drit": "done",
      "gifts": "done",
      "top5": "done",
      "qualities": "done",
      "timeframe": "done",
      "kiskii": "done",
      "rencya": "active",
      "believer": "done"
    }
  },
  "c4": {
    "drit": [],
    "top5": [],
    "gifts": [],
    "timeframe": [],
    "tools": {
      "drit": "done",
      "gifts": "active",
      "top5": "todo",
      "qualities": "todo",
      "timeframe": "todo",
      "kiskii": "todo",
      "rencya": "todo",
      "believer": "todo"
    }
  },
  "c5": {
    "drit": [],
    "top5": [],
    "gifts": [],
    "timeframe": [],
    "tools": {
      "drit": "done",
      "gifts": "done",
      "top5": "done",
      "qualities": "done",
      "timeframe": "done",
      "kiskii": "done",
      "rencya": "done",
      "believer": "done"
    }
  }
};
