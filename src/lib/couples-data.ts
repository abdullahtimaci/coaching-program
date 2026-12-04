// Timaci Couples Program curriculum, from design-reference/couples/couples-data.js.
// Lessons stay drafts until Timaci approves them: add a lesson number to REVIEWED_LESSONS
// to remove its "Draft: content pending review" label.

/** Lesson numbers Timaci has reviewed and approved. Empty: every lesson is still a draft. */
export const REVIEWED_LESSONS: number[] = [];
export const isDraftLesson = (n: number) => !REVIEWED_LESSONS.includes(n);

export type CouplesModule = { id: number; name: string; sub: string; color: string };
export type CouplesLesson = {
  n: number; module: number; title: string; subtitle: string; objective: string;
  together: string; tool: string; shift: [string, string];
};

export const CP_MODULES: CouplesModule[] = [
  {
    "id": 1,
    "name": "Where We Are",
    "sub": "Baseline & shared commitment",
    "color": "#FF6B12"
  },
  {
    "id": 2,
    "name": "Daily Respect",
    "sub": "DRiT & Natural Gifts, exchanged",
    "color": "#F0491F"
  },
  {
    "id": 3,
    "name": "Our Top 5",
    "sub": "Needs, qualities & shared vision",
    "color": "#D6246E"
  },
  {
    "id": 4,
    "name": "Rencya: 7 Keys",
    "sub": "The conversations most couples avoid",
    "color": "#B42078"
  },
  {
    "id": 5,
    "name": "Time Frame & Repair",
    "sub": "Pace, conflict, re-negotiation",
    "color": "#8E1F8C"
  },
  {
    "id": 6,
    "name": "Maintain",
    "sub": "Rituals that keep you aligned",
    "color": "#5A0E55"
  }
];

export const CP_LESSONS: CouplesLesson[] = [
  {
    "n": 1,
    "module": 1,
    "title": "Welcome: Love, Structured",
    "subtitle": "How to do this program together",
    "objective": "Agree on how you’ll move through the program: when you meet, how you listen and what “safe to share” means for both of you.",
    "together": "Set your weekly Timaci Date: same day, same time, phones away.",
    "tool": "Couple Agreement (page 1)",
    "shift": [
      "We’ll talk when something comes up.",
      "We have a set time to align."
    ]
  },
  {
    "n": 2,
    "module": 1,
    "title": "The Relationship Check-In",
    "subtitle": "An honest baseline",
    "objective": "Each partner privately rates the relationship across the 8 Timaci areas, then you compare without defending.",
    "together": "Complete the baseline separately. Share one strength and one growth area each.",
    "tool": "Baseline Check-In",
    "shift": [
      "I think we’re fine.",
      "We know exactly where we stand."
    ]
  },
  {
    "n": 3,
    "module": 1,
    "title": "Home Chemistry",
    "subtitle": "Do we still feel at home?",
    "objective": "Name the moments when you feel most at ease together, and what has quietly eroded that feeling.",
    "together": "Each write 3 “home” moments from the last month. Read them aloud.",
    "tool": "Home Chemistry reflection",
    "shift": [
      "The spark faded.",
      "We know what makes us feel at home, and we protect it."
    ]
  },
  {
    "n": 4,
    "module": 1,
    "title": "Timaci Believers, Together",
    "subtitle": "Choose the relationship on purpose",
    "objective": "Move from “we’re together” to “we are actively creating a great relationship.”",
    "together": "Write and sign your shared Believer statement.",
    "tool": "Ready / Believer, couples edition",
    "shift": [
      "We hope it works.",
      "We choose to build it."
    ]
  },
  {
    "n": 5,
    "module": 2,
    "title": "Your DRiT, My DRiT",
    "subtitle": "Daily Respect in Treatment, exchanged",
    "objective": "Each partner chooses their 5–7 DRiT behaviors and shares them as requests, not complaints.",
    "together": "Swap lists. Each partner repeats back what they heard.",
    "tool": "DRiT, two-partner view",
    "shift": [
      "You should know what I need.",
      "I told you clearly, and I listened to you."
    ]
  },
  {
    "n": 6,
    "module": 2,
    "title": "What I Will Give",
    "subtitle": "The other half of DRiT",
    "objective": "Commit to the specific daily behaviors you will provide, and how you’ll know you’re doing them.",
    "together": "Each choose 3 of your partner’s DRiT to practice this week.",
    "tool": "DRiT commitment card",
    "shift": [
      "I try my best.",
      "I know exactly what helps you feel valued."
    ]
  },
  {
    "n": 7,
    "module": 2,
    "title": "The Gifts I See in You",
    "subtitle": "Natural Gifts as appreciation",
    "objective": "Name the qualities you appreciate most in each other, and hear which of your own gifts your partner values.",
    "together": "Ask: “Which qualities do you appreciate most about me?”",
    "tool": "Natural Gifts, mirror exercise",
    "shift": [
      "We take each other for granted.",
      "We say out loud what we value."
    ]
  },
  {
    "n": 8,
    "module": 2,
    "title": "Our Daily Respect Agreement",
    "subtitle": "Turn lists into a living agreement",
    "objective": "Combine both partners’ DRiT into one shared agreement you revisit monthly.",
    "together": "Write your agreement and put it somewhere you’ll both see it.",
    "tool": "Our Timaci Agreement: DRiT",
    "shift": [
      "Respect depends on the day.",
      "Respect is part of our daily structure."
    ]
  },
  {
    "n": 9,
    "module": 3,
    "title": "Our Dream Relationship",
    "subtitle": "A shared manifestation list",
    "objective": "Each choose your dream relationship qualities, then build one shared list from the overlap.",
    "together": "Read your shared list together for one minute a day this week.",
    "tool": "Relationship Qualities, alignment view",
    "shift": [
      "We want different things.",
      "We can see what we both want."
    ]
  },
  {
    "n": 10,
    "module": 3,
    "title": "Your Top 5, My Top 5",
    "subtitle": "Home Chemistry + DRiT + three unique needs",
    "objective": "Each partner names their Top 5 Needs and explains why each one matters right now.",
    "together": "Ask: “What are the 5 most important qualities you need from me?”",
    "tool": "Top 5, two-partner view",
    "shift": [
      "I don’t know what you need.",
      "I know your five, and you know mine."
    ]
  },
  {
    "n": 11,
    "module": 3,
    "title": "Meeting Needs Without Keeping Score",
    "subtitle": "Giving without the ledger",
    "objective": "Learn to meet each other’s Top 5 out of choice, not obligation or score-keeping.",
    "together": "Each choose one of your partner’s needs to meet this week, unannounced.",
    "tool": "Needs in action log",
    "shift": [
      "I’ll give when you give.",
      "I give because I choose us."
    ]
  },
  {
    "n": 12,
    "module": 3,
    "title": "Our Shared Vision",
    "subtitle": "Where we’re going",
    "objective": "Write a short vision of the relationship you are building over the next 1, 5 and 10 years.",
    "together": "Write your vision statement together on your Timaci Date.",
    "tool": "Our Timaci Agreement: Vision",
    "shift": [
      "We’ll see where life takes us.",
      "We know where we’re going."
    ]
  },
  {
    "n": 13,
    "module": 4,
    "title": "The Rencya Date",
    "subtitle": "How to have hard conversations softly",
    "objective": "Learn the Rencya conversation format: curiosity, turns, listening, no instant agreement required.",
    "together": "Plan your first Rencya Date: light a candle, pour tea or wine.",
    "tool": "Rencya Date guide",
    "shift": [
      "We avoid the hard topics.",
      "We have a safe way to talk about anything."
    ]
  },
  {
    "n": 14,
    "module": 4,
    "title": "Money",
    "subtitle": "Earning, sharing, spending, saving",
    "objective": "Agree on who pays for what, shared vs. personal finances, and short- and long-term goals.",
    "together": "Each write your money expectations, then compare: 50/50, 70/30, by role…",
    "tool": "Rencya Key: Money",
    "shift": [
      "Money creates tension.",
      "Money follows an agreement."
    ]
  },
  {
    "n": 15,
    "module": 4,
    "title": "Sex & Intimacy",
    "subtitle": "Frequency, expectations, connection",
    "objective": "Talk openly about intimacy needs and how each partner feels most connected.",
    "together": "Share privately written answers. Listen first, solve later.",
    "tool": "Rencya Key: Sex",
    "shift": [
      "We don’t talk about it.",
      "We can talk about it without shame."
    ]
  },
  {
    "n": 16,
    "module": 4,
    "title": "Children & Family",
    "subtitle": "Wanting, raising and roles",
    "objective": "Align on children, parenting style, roles and extended family expectations.",
    "together": "Discuss where you agree, where you differ and what’s open.",
    "tool": "Rencya Key: Children",
    "shift": [
      "We assumed we agreed.",
      "We know where we stand."
    ]
  },
  {
    "n": 17,
    "module": 4,
    "title": "Schedule, Lifestyle & Home",
    "subtitle": "Daily rhythms and living arrangements",
    "objective": "Align on time together and apart, health and habits, and where and how you live.",
    "together": "Design your ideal week together, then compare it to your real week.",
    "tool": "Rencya Keys: Schedule & Lifestyle",
    "shift": [
      "Our routines clash.",
      "Our week reflects both of us."
    ]
  },
  {
    "n": 18,
    "module": 4,
    "title": "Other People & End Agreements",
    "subtitle": "Boundaries and protecting respect",
    "objective": "Set boundaries with friends, family and outside influence, and agree how you’d treat each other even if it ended.",
    "together": "Agree on 3 boundaries and one “respect even at the end” promise.",
    "tool": "Rencya Keys: Other People & End",
    "shift": [
      "Others decide for us.",
      "We protect our relationship together."
    ]
  },
  {
    "n": 19,
    "module": 5,
    "title": "Our Time Frame",
    "subtitle": "The next milestones",
    "objective": "Clarify timing for your next steps (moving in, engagement, marriage, children, retirement) and what is or isn’t negotiable.",
    "together": "Each fill in the Time Frame, then mark negotiables together.",
    "tool": "Time Frame, two-partner view",
    "shift": [
      "We’ll figure out the timing later.",
      "We share a timeline."
    ]
  },
  {
    "n": 20,
    "module": 5,
    "title": "Conflict & Repair",
    "subtitle": "Disagree without breaking",
    "objective": "Learn the Timaci repair conversation: pause, name the need, return to the agreement, repair.",
    "together": "Practice repair on one small, past disagreement.",
    "tool": "Repair conversation card",
    "shift": [
      "Conflict means something is wrong with us.",
      "Conflict shows where alignment needs updating."
    ]
  },
  {
    "n": 21,
    "module": 5,
    "title": "When Needs Change",
    "subtitle": "Re-negotiation as a skill",
    "objective": "Accept that needs evolve, and update your Top 5 and Rencya without fear.",
    "together": "Each name one need that has changed since you met.",
    "tool": "Re-negotiation guide",
    "shift": [
      "You’ve changed.",
      "We update our agreement as we grow."
    ]
  },
  {
    "n": 22,
    "module": 6,
    "title": "The Kiskii Check-In",
    "subtitle": "A monthly alignment ritual",
    "objective": "Turn Kiskii into a monthly couple check-in: DRiT, Top 5 and expectations reviewed and updated.",
    "together": "Schedule your monthly Kiskii Check-In for the next 3 months.",
    "tool": "Kiskii Check-In, couples edition",
    "shift": [
      "We check in when there’s a problem.",
      "We check in before there’s a problem."
    ]
  },
  {
    "n": 23,
    "module": 6,
    "title": "Deepening Connection",
    "subtitle": "Curiosity, intimacy, shared experiences",
    "objective": "Build depth through curiosity, new shared experiences and intentional intimacy.",
    "together": "Plan one new shared experience this month.",
    "tool": "36 Timaci curiosity questions",
    "shift": [
      "Connection should happen naturally.",
      "Connection deepens through effort."
    ]
  },
  {
    "n": 24,
    "module": 6,
    "title": "Our Timaci Lifestyle",
    "subtitle": "Your maintenance plan & graduation",
    "objective": "Combine everything into one Timaci Agreement and a maintenance plan you’ll both keep.",
    "together": "Sign Our Timaci Agreement together. Celebrate.",
    "tool": "Our Timaci Agreement: complete",
    "shift": [
      "We finished the course.",
      "We live the Timaci lifestyle, together."
    ]
  }
];

/** Qualities partners choose their 3 unique Top 5 needs from. */
export const CP_QUALITIES: string[] = [
  "Trust",
  "Honesty",
  "Loyalty",
  "Emotional safety",
  "Open communication",
  "Playfulness",
  "Passion",
  "Affection",
  "Stability",
  "Shared vision",
  "Adventure",
  "Quality time",
  "Romance",
  "Teamwork",
  "Peace",
  "Growth together",
  "Humor",
  "Family orientation"
];

export const CHECKIN_QUESTIONS = [
  "Did you feel respected daily this month? (DRiT)",
  "Are your Top 5 still your Top 5?",
  "Did anything change in your expectations or timeline?",
  "Which Rencya key needs a conversation?",
  "What is one thing your partner did that made you feel valued?",
];

export const RENCYA_STATUS = [
  { id: "agree", label: "Aligned" },
  { id: "open", label: "Discussing" },
  { id: "differ", label: "Differ" },
] as const;
export type RencyaStatus = (typeof RENCYA_STATUS)[number]["id"];

export const TOP5_MAX = 3;
export const DRIT_MAX = 7;

export const cpLesson = (n: number) => CP_LESSONS.find((l) => l.n === n);
export const cpModule = (id: number) => CP_MODULES.find((m) => m.id === id);
/** Which Agreement / Check-In screen a lesson tool opens, if any. */
export const toolRoute = (tool: string) =>
  /DRiT|Top 5|Rencya|Agreement|Qualities/.test(tool) ? "/couples/agreement" : /Kiskii/.test(tool) ? "/couples/checkin" : null;
