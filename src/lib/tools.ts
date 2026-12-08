// The 8 Client Toolkit worksheets (content from design-reference/portal/tools-data.js).

type Base = { id: string; name: string; full: string; lesson: number; rule: string; intro: string };
export type PickTool = Base & {
  kind: "pick";
  items: string[];
  min?: number;
  max?: number;
  summary: string;
  /** Clients may add their own entries; they count toward `max`. */
  allowCustom?: boolean;
};
export type Top5Tool = Base & { kind: "top5" };
export type TimeframeTool = Base & { kind: "timeframe"; items: string[] };
export type KiskiiTool = Base & { kind: "kiskii"; steps: { step: string; q: string }[] };
export type RencyaTool = Base & { kind: "rencya"; keys: { k: string; d: string }[] };
export type BelieverTool = Base & { kind: "believer" };
export type Tool = PickTool | Top5Tool | TimeframeTool | KiskiiTool | RencyaTool | BelieverTool;

const SUMMARY: Record<string, string> = { drit: "My DRiT", gifts: "My Top Gifts", qualities: "My Dream Relationship" };

export const TOOLS: Tool[] = [
  {
    kind: "pick", id: "drit", name: "DRiT", full: "Daily Respect in Treatment", lesson: 1, rule: "Choose 5–7",
    intro: "Choose the 5–7 DRiT behaviors that matter most to you. If one that feels important is missing, add it to your list.",
    summary: SUMMARY.drit, min: 5, max: 7, allowCustom: true,
    items: ["Helps with daily responsibilities","Cleans up after meals","Takes initiative without being asked","Sends a check-in message during the day","Says ‘good morning’ and ‘good night’","Communicates if busy or unavailable","Speaks with a calm and respectful tone","Uses ‘please’ and ‘thank you’","Shows physical affection (hug, touch, kiss)","Smiles and shows warmth","Uses loving and kind words","Gives full attention when speaking","Puts phone away during conversations","Listens without interrupting","Asks about your day","Notices your emotional state","Adjusts when you are tired or stressed","Avoids yelling, insults, or dismissiveness","Keeps communication respectful during conflict","Follows through on what they say","Shows consistency day-to-day","Includes you in decisions","Acts as a partner","Makes you feel safe and respected","Brings thoughtful gifts or small surprises","Plans or suggests going to dinner together","Shares meals together","Spends quality time during activities outside","Plays games together (like cards)","Cooks for me","Cleans up after I cook","Takes out the trash without being asked","Gives me a good night kiss","Cuddles with me while we sleep"],
  },
  {
    kind: "pick", id: "gifts", name: "Natural Gifts", full: "What you naturally bring", lesson: 2, rule: "Top 10",
    intro: "Choose the qualities that feel true for you. Then ask your partner: “Which qualities do you appreciate most about me?”",
    summary: SUMMARY.gifts, min: 10, max: 10,
    items: ["Kindness","Warmth","Affection","Emotional intelligence","Honesty","Loyalty","Playfulness","Sense of humor","Confidence","Integrity","Dependability","Compassion","Empathy","Generosity","Resilience","Positive mindset","Self-awareness","Emotional maturity","Creativity","Curiosity","Strong communication","Leadership","Supportiveness","Ability to connect deeply","Desire for growth","Attractive presence","Congruent (aligned words and actions)","Positive attitude","Emotionally available","Passionate","Forgiving","Family-oriented","Timaci believer"],
  },
  {
    kind: "top5", id: "top5", name: "Top 5 Needs", full: "Your relationship structure", lesson: 3, rule: "2 fixed + 3 chosen",
    intro: "Home Chemistry and Daily Respect in Treatment are always included. Choose the 3 qualities that matter most to you right now.",
  },
  {
    kind: "pick", id: "qualities", name: "Relationship Qualities", full: "Manifestation list", lesson: 4, rule: "Read 1 min daily",
    intro: "Choose every quality that describes your dream relationship. Read the list for one minute each day, with certainty.",
    summary: SUMMARY.qualities,
    items: ["Emotional intimacy","Trust","Honesty","Loyalty","Respect","Consistent kindness","Compassion","Empathy","Playfulness","Fun","Passion","Affection","Physical attraction","Emotional safety","Open communication","Deep connection","Understanding","Support","Encouragement","Consistency","Reliability","Stability","Peace","Calmness","Joy","Shared values","Shared vision","Growth mindset","Teamwork","Partnership","Accountability","Forgiveness","Patience","Appreciation","Gratitude","Romance","Adventure","Security","Commitment","Faithfulness","Transparency","Authenticity","Quality time","Healthy boundaries","Friendship","Humor","Sexual compatibility","Respect during conflict","Growth together","Aligned lifestyle"],
  },
  {
    kind: "timeframe", id: "timeframe", name: "Time Frame", full: "Your relationship timeline", lesson: 5, rule: "Before you meet",
    intro: "Many relationships end in the first 6–12 months because this was never discussed. Define your timeline clearly.",
    items: ["Boyfriend / girlfriend","Exclusivity","Engagement","Marriage","Children","Retirement planning"],
  },
  {
    kind: "kiskii", id: "kiskii", name: "Kiskii™", full: "Check-in & conversation", lesson: 6, rule: "Before the first date",
    intro: "Kiskii is not about bonding. It is about clarity, alignment, protection and direction.",
    steps: [{"step":"Permission","q":"“Can I ask you a few questions before we go on a date?”"},{"step":"Relationship direction","q":"“What kind of relationship are you looking for?”"},{"step":"Timeframe","q":"“What is your timeframe?”"},{"step":"Core values","q":"“What are the most important qualities in your dream relationship?”"},{"step":"Phone connection","q":"“I would love to have a phone conversation before we meet.”"}],
  },
  {
    kind: "rencya", id: "rencya", name: "Rencya™", full: "7 Keys of Alignment", lesson: 7, rule: "7 keys",
    intro: "These are the areas where most relationships fail when they aren’t discussed.",
    keys: [{"k":"Sex","d":"Frequency, expectations, connection"},{"k":"Children","d":"Do you want children, parenting style, role"},{"k":"Money","d":"Who pays for what, shared vs personal, goals"},{"k":"Schedule","d":"Time together, work-life balance, routines"},{"k":"Lifestyle","d":"Health, habits, home, daily way of living"},{"k":"Other People","d":"Friends, family, boundaries, outside influence"},{"k":"End Agreements","d":"Assets, separation, respect even at the end"}],
  },
  {
    kind: "believer", id: "believer", name: "Ready / Believer", full: "Timaci identity", lesson: 8, rule: "Declare it",
    intro: "Timaci Ready: you understand the method. Timaci Believer: you choose to practice it and show up consistently.",
  },
];

export const toolById = (id: string) => TOOLS.find((t) => t.id === id);
export const toolForLesson = (n: number) => TOOLS.find((t) => t.lesson === n);
export const TOP5_FIXED = ["Home Chemistry", "Daily Respect in Treatment"];
