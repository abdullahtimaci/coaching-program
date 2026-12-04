// Grow Your Practice: DRAFT content from design-reference/portal/marketing-data.js.
// Placeholder marketing curriculum until Timaci supplies final teachings. <DraftNote /> is shown once for the section, on Growth Home.

export type GrowModule = { id: string; name: string; sub: string; lessons: number[] };
export type GrowLesson = {
  n: number; title: string; subtitle: string; objective: string; teaching: string[]; steps: string[];
  script: string; assignment: string; metric: string; transform: [string, string]; principle: string;
};
export type LeadStage = "new" | "booked" | "proposal" | "enrolled";
export type Lead = { id: string; name: string; src: string; stage: LeadStage; pkg: string; val: number; note: string; age: string };
export type Script = { cat: string; t: string; s: string };

export const GROW_MODULES: GrowModule[] = [
  {
    "id": "M1",
    "name": "Position",
    "sub": "Who you serve & why you",
    "lessons": [
      1,
      2
    ]
  },
  {
    "id": "M2",
    "name": "Offer",
    "sub": "Packages, pricing, the front door",
    "lessons": [
      3,
      4
    ]
  },
  {
    "id": "M3",
    "name": "Attract",
    "sub": "Directory, content, referral partners",
    "lessons": [
      5,
      6,
      7
    ]
  },
  {
    "id": "M4",
    "name": "Convert",
    "sub": "Strategy Session to enrollment",
    "lessons": [
      8,
      9
    ]
  },
  {
    "id": "M5",
    "name": "Retain & Grow",
    "sub": "Results, referrals, recurring revenue",
    "lessons": [
      10,
      11,
      12
    ]
  }
];

export const GROW_LESSONS: GrowLesson[] = [
  {
    "n": 1,
    "title": "Your Timaci Niche",
    "subtitle": "Choose who you serve",
    "objective": "Define the specific person you help, so your profile, content and conversations speak to one client instead of everyone.",
    "teaching": [
      "A niche is not a limit. It is a signal. “I help everyone find love” is forgettable. “I help women dating in midlife choose alignment over chemistry” gets remembered and referred.",
      "Your niche comes from your story, your network and the Timaci step your clients struggle with most."
    ],
    "steps": [
      "List the three groups you already know well (age, life stage, profession, community).",
      "Choose the group whose pain you understand from the inside.",
      "Name the Timaci step they most need: DRiT, Kiskii, Rencya or Time Frame.",
      "Write your one-line niche statement."
    ],
    "script": "“I help [who] who are tired of [pain] use the Timaci Method™ to [outcome].”",
    "assignment": "Write your niche statement and test it on 3 people in your target group. Do they say “that’s me”?",
    "metric": "Niche statement approved by your Lead Professional",
    "transform": [
      "I help anyone looking for love.",
      "I help a specific person, with a specific method, toward a specific result."
    ],
    "principle": "Clarity attracts. The same structure you teach clients, you apply to your own practice."
  },
  {
    "n": 2,
    "title": "Your Story & Profile Page",
    "subtitle": "Turn your timaci.pro listing into your best salesperson",
    "objective": "Write a profile that builds trust in 30 seconds and leads the visitor to book a Strategy Session.",
    "teaching": [
      "Visitors read three things: the headline, your story and the first package. Everything else is supporting evidence.",
      "Your story is not your résumé. It is why you understand them, and why you chose a structured method."
    ],
    "steps": [
      "Write a headline that names the outcome, not your title.",
      "Write a 3-paragraph story: where you were, what you learned, why Timaci.",
      "Choose 3–5 client outcomes using the Method’s words (clarity, alignment, structure).",
      "Add a warm, well-lit photo that looks like you on a Strategy Session.",
      "Make “Book a Strategy Session” the main button."
    ],
    "script": "“As a woman dating in midlife, I know how hard it is to find genuine love. That’s why I teach a method, not luck.”",
    "assignment": "Complete your profile in the Profile Builder and publish it to the directory.",
    "metric": "Profile 100% complete · published",
    "transform": [
      "My profile lists my credentials.",
      "My profile makes the right client feel understood."
    ],
    "principle": "People don’t buy coaching. They buy a coach who understands them, and a method they can trust."
  },
  {
    "n": 3,
    "title": "Your Package Ladder",
    "subtitle": "Price with confidence inside your license range",
    "objective": "Set up your Timaci packages and prices within your license level’s range, and know exactly what each one delivers.",
    "teaching": [
      "Every Timaci Professional offers the same packages, so clients know what they’re getting. Your license level sets your price range.",
      "Every package ends in a clear deliverable: a Timaci Profile, a live dating plan or a committed relationship."
    ],
    "steps": [
      "Review the package ladder: Strategy Session → Clarity → Foundation → Launch → Complete → VIP.",
      "Set your price for each package inside your range.",
      "Decide which packages you offer now (start with 3).",
      "Turn on payment plans for packages over $2,500."
    ],
    "script": "“Most clients start with Clarity. In three sessions you leave with your DRiT, your Natural Gifts and your Top 5 Needs.”",
    "assignment": "Set your packages and prices under My Packages in the Profile Builder.",
    "metric": "3 packages live",
    "transform": [
      "I don’t know what to charge.",
      "My prices follow a structure, and I can explain the value of each one."
    ],
    "principle": "A clear offer is a kindness. It removes guessing, for your client and for you."
  },
  {
    "n": 4,
    "title": "The Strategy Session",
    "subtitle": "Your front door",
    "objective": "Run every new conversation through one paid, structured 45–60 minute session that diagnoses, gives real value and recommends a path.",
    "teaching": [
      "The Strategy Session is not a sales call. It is a mini Timaci experience. The client should leave with clarity, even if they never buy.",
      "Credit the fee toward any package booked within 7 days. That turns a cost into a first step."
    ],
    "steps": [
      "Open: “What made you reach out now?”",
      "Diagnose: walk through Home Chemistry and DRiT in their last relationship.",
      "Reveal: name the pattern using Timaci language.",
      "Recommend: one package, one reason.",
      "Close: offer the 7-day credit."
    ],
    "script": "“Based on what you shared, the gap is structure, not attraction. Clarity is designed for exactly that. Would you like to start this week?”",
    "assignment": "Role-play the Strategy Session twice with a peer and record one.",
    "metric": "Strategy Session → package conversion ≥ 40%",
    "transform": [
      "I give free calls and hope they buy.",
      "I run a valuable, paid session that leads naturally to a recommendation."
    ],
    "principle": "Lead with clarity. Enrollment follows clarity."
  },
  {
    "n": 5,
    "title": "Directory Leads",
    "subtitle": "Respond fast, respond with structure",
    "objective": "Turn timaci.pro directory inquiries into booked Strategy Sessions within 24 hours.",
    "teaching": [
      "Directory leads already trust the Method. Your job is to be fast and clear.",
      "Most leads choose whoever replies first with a clear next step."
    ],
    "steps": [
      "Reply within 2 hours during business hours.",
      "Thank them, reflect one thing they wrote, and offer two time slots.",
      "Send the booking link and one Timaci worksheet (DRiT) to start.",
      "Follow up at 24 h and again at 72 h."
    ],
    "script": "“Thank you for reaching out. You mentioned you keep choosing chemistry over consistency. That’s exactly what we work on first. I have Tuesday at 10 or Thursday at 2. Which works for you?”",
    "assignment": "Set up your lead reply templates in the Script Library.",
    "metric": "Median reply time < 2 hours",
    "transform": [
      "I reply when I have time.",
      "Every lead gets a fast, warm, structured reply."
    ],
    "principle": "Speed is respect. A clear next step is care."
  },
  {
    "n": 6,
    "title": "Content That Teaches the Method",
    "subtitle": "Social media without the noise",
    "objective": "Post consistent content that teaches one Timaci idea at a time and invites the right people to book.",
    "teaching": [
      "Your content is a preview of your coaching. Teach the concepts (DRiT, Kiskii, Time Frame) in plain language.",
      "Three post types: Teach (a concept), Show (a client shift, with consent), Invite (a clear call to action)."
    ],
    "steps": [
      "Choose two platforms where your niche spends time.",
      "Post three times a week: Teach, Show, Invite.",
      "Use the Method’s words consistently. They build brand recognition.",
      "End every Invite post with one action: book a Strategy Session."
    ],
    "script": "“Chemistry gets attention. Daily Respect keeps it. What are the 5–7 daily behaviors that make you feel safe? Comment “DRiT” and I’ll send you the worksheet.”",
    "assignment": "Plan two weeks of posts with the content templates.",
    "metric": "6 posts · 2 weeks",
    "transform": [
      "I post when I feel inspired.",
      "I teach one idea, consistently, and invite clearly."
    ],
    "principle": "Teach the method in public. The right clients will recognize themselves."
  },
  {
    "n": 7,
    "title": "Referral Partners",
    "subtitle": "Build a network that sends you clients",
    "objective": "Build 5 referral partnerships with professionals who already serve your niche.",
    "teaching": [
      "Your best clients often come through people they already trust: therapists, stylists, salons, fitness coaches, financial advisors, divorce attorneys.",
      "Offer partners something useful: a free Timaci talk for their clients, or a DRiT worksheet they can share."
    ],
    "steps": [
      "List 15 professionals who serve your niche.",
      "Choose 5 with high trust and steady client flow.",
      "Offer a 20-minute coffee and a value offer.",
      "Give them a simple referral card or link.",
      "Thank every referral personally."
    ],
    "script": "“Many of your clients probably talk about their relationships. I teach a structured method for choosing well. Could I offer your clients a free 30-minute workshop?”",
    "assignment": "Add 5 referral partners to Leads and book 2 coffees.",
    "metric": "5 partners · 2 meetings",
    "transform": [
      "I wait for clients to find me.",
      "Trusted partners send clients to me."
    ],
    "principle": "Relationships build businesses. Practice the Method in your partnerships too."
  },
  {
    "n": 8,
    "title": "Enrollment Conversations",
    "subtitle": "Recommend with confidence",
    "objective": "Present your recommendation clearly, handle questions calmly and invite a decision.",
    "teaching": [
      "A recommendation is a professional opinion, not pressure.",
      "Objections are usually questions: about money, time or trust."
    ],
    "steps": [
      "Restate their goal in their own words.",
      "Name the package and its deliverable.",
      "Share the investment and the payment plan in one sentence.",
      "Stop talking. Let them respond.",
      "Answer the real question behind the objection."
    ],
    "script": "“The investment is $3,200, or three payments of $1,100. You’ll finish with a complete relationship structure you can share. Does that feel like the right next step?”",
    "assignment": "Practice the 4 most common objections in the Script Library.",
    "metric": "Proposal → enrolled ≥ 50%",
    "transform": [
      "I feel awkward talking about money.",
      "I present my offer as clearly as I teach the Method."
    ],
    "principle": "Clarity is kind. Give people a clear decision to make."
  },
  {
    "n": 9,
    "title": "Follow-Up System",
    "subtitle": "Most enrollments happen after the first call",
    "objective": "Follow up with every lead and proposal with structure, warmth and a deadline.",
    "teaching": [
      "Many decisions take 3–5 touches. Stopping at one leaves clients and income on the table.",
      "Follow up with value: a worksheet, an insight, a reminder of their goal."
    ],
    "steps": [
      "Day 1: recap email with their pattern and recommendation.",
      "Day 3: share one worksheet related to their goal.",
      "Day 6: reminder that the 7-day credit ends tomorrow.",
      "Day 14: personal check-in, no pressure.",
      "Move the lead to “Nurture” if there’s no answer."
    ],
    "script": "“I’ve been thinking about what you said about your timeline. Here’s the Time Frame worksheet. Your session credit is valid until Friday.”",
    "assignment": "Set up the follow-up sequence for your open proposals.",
    "metric": "100% of proposals followed up",
    "transform": [
      "If they’re interested, they’ll call.",
      "I guide every lead to a clear decision."
    ],
    "principle": "Follow-through is Daily Respect in business."
  },
  {
    "n": 10,
    "title": "Testimonials & Results",
    "subtitle": "Capture proof, with consent",
    "objective": "Collect testimonials ethically at Lesson 20 and turn client results into trust.",
    "teaching": [
      "The best testimonials are specific: where they were, what changed, what they have now.",
      "Always get written consent and respect confidentiality. Never pressure a client."
    ],
    "steps": [
      "Use the Lesson 20 testimonial prompts.",
      "Get written permission and choose first name only, initials or anonymous.",
      "Add the testimonial to your profile.",
      "Turn one testimonial into a “Show” post."
    ],
    "script": "“Before Timaci, I believed… Now I understand… The tool that changed the most for me was…”",
    "assignment": "Request testimonials from your last 3 completed clients.",
    "metric": "3 testimonials on profile",
    "transform": [
      "My results stay invisible.",
      "Real client results build trust for me."
    ],
    "principle": "Results speak with more authority than any promise."
  },
  {
    "n": 11,
    "title": "Timaci Circle",
    "subtitle": "Recurring revenue after the program",
    "objective": "Invite graduating clients into the monthly Timaci Circle so the relationship keeps growing after the program ends.",
    "teaching": [
      "Lesson 19 teaches that relationships need maintenance. So does your client relationship.",
      "Circle members get a monthly Kiskii check-in, a group call and worksheet access."
    ],
    "steps": [
      "Introduce Circle at Lesson 18.",
      "Invite at Lesson 20 with a graduation offer.",
      "Run one monthly group call.",
      "Run quarterly Kiskii check-ins."
    ],
    "script": "“Timaci is how you live now. Circle keeps you aligned: a monthly check-in, a group call, and me in your corner.”",
    "assignment": "Invite your next graduating client to Circle.",
    "metric": "Circle conversion ≥ 30% of graduates",
    "transform": [
      "Clients leave when the program ends.",
      "Clients stay connected and keep growing."
    ],
    "principle": "Maintenance over neglect, in love and in business."
  },
  {
    "n": 12,
    "title": "Workshops & Events",
    "subtitle": "Teach one-to-many",
    "objective": "Run a 60-minute Timaci workshop that fills your Strategy Session calendar.",
    "teaching": [
      "A workshop lets 20 people experience the Method at once.",
      "Teach one tool fully (DRiT or Kiskii) and invite attendees to a Strategy Session."
    ],
    "steps": [
      "Choose a partner venue or go online.",
      "Teach: Chemistry vs. Daily Respect (20 min).",
      "Exercise: attendees choose their 5–7 DRiT (20 min).",
      "Share: 2 volunteers (10 min).",
      "Invite: event-only Strategy Session offer (10 min)."
    ],
    "script": "“If tonight gave you clarity, imagine what happens when we build your full structure. Tonight only, book a Strategy Session at the workshop rate.”",
    "assignment": "Schedule your first workshop with a referral partner.",
    "metric": "1 workshop · 5 Strategy Sessions booked",
    "transform": [
      "I enroll clients one at a time.",
      "I teach many people and enroll the ready ones."
    ],
    "principle": "Teach generously. The Method sells itself when people experience it."
  }
];

export const LEAD_STAGES: { id: LeadStage; name: string }[] = [
  {
    "id": "new",
    "name": "New inquiry"
  },
  {
    "id": "booked",
    "name": "Strategy Session booked"
  },
  {
    "id": "proposal",
    "name": "Recommendation sent"
  },
  {
    "id": "enrolled",
    "name": "Enrolled"
  }
];

/** SAMPLE leads. GoHighLevel is the system of record for leads; this board is a demo until it is connected. */
export const SAMPLE_LEADS: Lead[] = [
  {
    "id": "l1",
    "name": "Rachel Kim",
    "src": "Directory",
    "stage": "new",
    "pkg": "Clarity",
    "val": 1295,
    "note": "“I keep choosing chemistry over consistency.”",
    "age": "2h"
  },
  {
    "id": "l2",
    "name": "Jordan Pike",
    "src": "Instagram",
    "stage": "new",
    "pkg": "Strategy Session",
    "val": 200,
    "note": "Commented “DRiT” on Tuesday’s post.",
    "age": "5h"
  },
  {
    "id": "l3",
    "name": "Simone Adeyemi",
    "src": "Referral · Glow Studio",
    "stage": "new",
    "pkg": "Foundation",
    "val": 3200,
    "note": "Referred by salon partner.",
    "age": "1d"
  },
  {
    "id": "l4",
    "name": "Lauren Whitfield",
    "src": "Directory",
    "stage": "booked",
    "pkg": "Foundation",
    "val": 3200,
    "note": "Strategy Session Thu 2:00.",
    "age": "2d"
  },
  {
    "id": "l5",
    "name": "Chris Navarro",
    "src": "Workshop",
    "stage": "booked",
    "pkg": "Launch",
    "val": 4800,
    "note": "Attended the DRiT workshop.",
    "age": "3d"
  },
  {
    "id": "l6",
    "name": "Elena Brooks",
    "src": "Directory",
    "stage": "proposal",
    "pkg": "Launch",
    "val": 4800,
    "note": "Credit valid until Friday.",
    "age": "4d"
  },
  {
    "id": "l7",
    "name": "Megan & Tom Ruiz",
    "src": "Referral · Therapist",
    "stage": "proposal",
    "pkg": "Couples Alignment",
    "val": 2800,
    "note": "Wants to start after holidays.",
    "age": "6d"
  },
  {
    "id": "l8",
    "name": "Natalie Cho",
    "src": "Instagram",
    "stage": "enrolled",
    "pkg": "Clarity",
    "val": 1295,
    "note": "Starts Monday.",
    "age": "1w"
  },
  {
    "id": "l9",
    "name": "Grace Holloway",
    "src": "Directory",
    "stage": "enrolled",
    "pkg": "Foundation",
    "val": 3200,
    "note": "Paid in 3 installments.",
    "age": "2w"
  }
];

export const SCRIPTS: Script[] = [
  {
    "cat": "Lead reply",
    "t": "First reply to a directory inquiry",
    "s": "Thank you for reaching out, [Name]. You mentioned [their words]. That’s exactly what we work on first in the Timaci Method™. I have [Day] at [Time] or [Day] at [Time] for a Strategy Session. Which works for you?"
  },
  {
    "cat": "Lead reply",
    "t": "24-hour follow-up",
    "s": "Hi [Name], just making sure my note reached you. Here is the DRiT worksheet so you can start thinking about what Daily Respect looks like for you. My Strategy Session times are still open."
  },
  {
    "cat": "Strategy Session",
    "t": "Opening question",
    "s": "What made you reach out now, and what would feel different in your love life six months from today?"
  },
  {
    "cat": "Strategy Session",
    "t": "The recommendation",
    "s": "Based on what you shared, the gap is structure, not attraction. Clarity is designed for exactly that. In three sessions you leave with your DRiT, Natural Gifts and Top 5 Needs. Would you like to start this week?"
  },
  {
    "cat": "Objections",
    "t": "“It’s a lot of money.”",
    "s": "I understand. Can I ask what another year of the same pattern would cost you, emotionally and in time? We also offer three monthly payments, so it fits your budget."
  },
  {
    "cat": "Objections",
    "t": "“I need to think about it.”",
    "s": "Of course. What part would you like to think through? I’m happy to answer anything now. Your session credit is valid for 7 days."
  },
  {
    "cat": "Objections",
    "t": "“I can do this on my own.”",
    "s": "You absolutely can start on your own. The self-guided course is a great option. Coaching is for people who want structure, accountability and someone who sees the patterns they can’t."
  },
  {
    "cat": "Objections",
    "t": "“Is now the right time?”",
    "s": "The Method starts with you, not a partner. Lessons 1–3 build your clarity whether you’re dating or not, so you’re ready when the right person appears."
  },
  {
    "cat": "Content",
    "t": "Teach post: DRiT",
    "s": "Chemistry gets attention. Daily Respect keeps it. What are the 5–7 daily behaviors that make you feel safe and valued? Comment “DRiT” and I’ll send you the worksheet."
  },
  {
    "cat": "Content",
    "t": "Teach post: Kiskii",
    "s": "Before the first date, ask: “What kind of relationship are you looking for?” If they won’t answer, that is your answer. Clarity before connection."
  },
  {
    "cat": "Content",
    "t": "Invite post",
    "s": "I have 3 Strategy Session spots open this month for [niche] who are ready to date with structure instead of hope. Link in bio."
  },
  {
    "cat": "Partners",
    "t": "Referral partner outreach",
    "s": "Hi [Name], many of your clients probably talk about their relationships. I teach the Timaci Method™, a structured approach to choosing well. Could I offer your clients a free 30-minute workshop?"
  }
];

/** SAMPLE weekly growth actions. */
export const GROWTH_ACTIONS: string[] = [
  "Reply to 3 new inquiries",
  "Post Tuesday’s Teach post (DRiT)",
  "Follow up with Elena Brooks (credit ends Friday)",
  "Coffee with Glow Studio (referral partner)",
  "Finish Lesson 6: Content That Teaches the Method"
];

export const growLesson = (n: number) => GROW_LESSONS.find((l) => l.n === n);
export const growModule = (n: number) => GROW_MODULES.find((m) => m.lessons.includes(n));
export const usd = (n: number) => "$" + n.toLocaleString("en-US");
