import Image from "next/image";
import Link from "next/link";
import { ByRole, ViewerFirstName } from "@/components/ByRole";
import { Greeting, TodayDate } from "@/components/clock";
import { Icon } from "@/components/Icon";
import { Eyebrow, Pill, STAGE_TONE, TopBar } from "@/components/ui";
import { currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { getDb } from "@/db";
import { linkClientAccount, ownClientRecord } from "@/lib/clients-repo";
import { getViewer, isLive } from "@/lib/live";
import { LESSONS, lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS, SAMPLE_CLIENT_USER, SAMPLE_COACH } from "@/lib/sample";

const DAYS: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const sessionTime = (next: string) => next.split("·")[1]?.trim() ?? next;
const sessionLong = (next: string) => {
  const [d, t] = next.split("·").map((s) => s.trim());
  return `${DAYS[d] ?? d} at ${t}`;
};
const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const countWord = (n: number) => NUMBER_WORDS[n] ?? String(n);
const firstSentence = (s: string) => s.split(".")[0] + ".";

export default function TodayPage() {
  if (!isLive()) {
    const me = SAMPLE_CLIENT_USER;
    return (
      <ByRole
        coach={<CoachToday />}
        client={<ClientToday firstName={me.name.split(" ")[0]} lesson={me.lesson} identity={me.status} lede={`Your next session is ${sessionLong(me.next)}. Read the handout before you meet.`} />}
      />
    );
  }
  return (
    <ByRole
      coach={<CoachToday live />}
      client={<Suspense fallback={null}><LiveClientToday /></Suspense>}
    />
  );
}

/** Live client: their own lesson from the roster. Links the account on first visit if the webhook hasn't. */
async function LiveClientToday() {
  const v = await getViewer();
  if (!v || v.role !== "client") return null;
  const db = getDb();
  let record = await ownClientRecord(db, v.userId);
  const u = await currentUser();
  if (!record && u) {
    await linkClientAccount(db, { clerkUserId: u.id, email: u.primaryEmailAddress?.emailAddress ?? null, clientRecordId: u.publicMetadata?.clientRecordId });
    record = await ownClientRecord(db, v.userId);
  }
  return (
    <ClientToday
      firstName={u?.firstName || record?.name.split(" ")[0] || "there"}
      lesson={record?.currentLesson ?? 1}
      identity={record?.identity ?? "Ready"}
      lede={record ? "Read your lesson handout before your next session with your coach." : "Your coach hasn't added you to their roster yet. You can start with Lesson 01."}
    />
  );
}

function CoachToday({ live }: { live?: boolean }) {
  const sessions = SAMPLE_CLIENTS.slice(0, 4);
  const upNextClient = SAMPLE_CLIENTS[0];
  const L = lessonByN(upNextClient.lesson)!;
  const believers = SAMPLE_CLIENTS.filter((c) => c.status === "Believer").length;

  return (
    <>
      <TopBar
        crumbs={[{ label: "Today" }]}
        right={<Link href="/method/clients" className="btn btn-p"><Icon name="plus" size={16} /> New client</Link>}
      />
      <div className="pg-in">
        {live && <div className="note"><b>Sample sessions.</b> Sessions and stats below are sample data until bookings are connected from GoHighLevel. Your real roster is under <Link href="/method/clients" className="lnk">Clients</Link>.</div>}
        <section className="hero">
          <div>
            <Eyebrow orange><TodayDate /></Eyebrow>
            <h1 className="h-xl">
              <Greeting />, {live ? <ViewerFirstName fallback="Coach" /> : SAMPLE_COACH.firstName}.<br />
              <span className="grad-t">{countWord(sessions.length)} session{sessions.length === 1 ? "" : "s"} today.</span>
            </h1>
            <p className="lede">Two clients are at the Kiskii stage. One couple needs to revisit Rencya: Money.</p>
          </div>
          <div className="hero-stats">
            <div className="st"><div className="st-v">{SAMPLE_CLIENTS.length}</div><div className="st-k">Active clients</div></div>
            <div className="st"><div className="st-v">{believers}<small>/{SAMPLE_CLIENTS.length}</small></div><div className="st-k">Timaci Believers</div></div>
            <div className="st"><div className="st-v">3</div><div className="st-k">Exclusive this quarter</div></div>
          </div>
        </section>

        <div className="grid-2">
          <section className="card">
            <div className="card-h">
              <h2 className="h-s">Sessions</h2>
              <Link href="/method/clients" className="lnk">All clients <Icon name="arrow" size={14} /></Link>
            </div>
            <div className="sess">
              {sessions.map((c) => (
                <Link key={c.id} href={`/method/clients/${c.id}`} className="sess-row">
                  <div className="sess-t">{sessionTime(c.next)}</div>
                  <div className="av">{c.initials}</div>
                  <div>
                    <div className="sess-n">{c.name}</div>
                    <div className="sess-l">Lesson {pad(c.lesson)} · {lessonByN(c.lesson)?.title}</div>
                  </div>
                  <Pill tone={STAGE_TONE[c.stage]}>{c.stage}</Pill>
                  <Icon name="arrow" size={16} />
                </Link>
              ))}
            </div>
          </section>

          <section className="card card-feat">
            <Eyebrow orange>Up next · Prepare</Eyebrow>
            <div className="up-n">Lesson {pad(L.n)}</div>
            <h2 className="h-l">{L.title}</h2>
            <p className="sub-m">{L.subtitle}. With {upNextClient.name}, {sessionLong(upNextClient.next)}.</p>
            <div className="up-p">“{firstSentence(L.principle)}”</div>
            <Link href={`/method/curriculum/${L.n}`} className="btn btn-k"><Icon name="play" size={14} /> Open lesson plan</Link>
          </section>
        </div>

        <TheEight showCounts />
      </div>
    </>
  );
}

function ClientToday({ firstName, lesson, identity, lede }: { firstName: string; lesson: number; identity: string; lede: string }) {
  const L = lessonByN(lesson)!;
  return (
    <>
      <TopBar crumbs={[{ label: "Today" }]} />
      <div className="pg-in">
        <section className="hero">
          <div>
            <Eyebrow orange><TodayDate /></Eyebrow>
            <h1 className="h-xl">
              <Greeting />, {firstName}.<br />
              <span className="grad-t">Lesson {pad(L.n)}: {L.title}.</span>
            </h1>
            <p className="lede">{lede}</p>
          </div>
          <div className="hero-stats">
            <div className="st"><div className="st-v">{lesson}<small>/{LESSONS.length}</small></div><div className="st-k">Current lesson</div></div>
            <div className="st"><div className="st-v">{identity}</div><div className="st-k">Timaci identity</div></div>
          </div>
        </section>

        <section className="card card-feat">
          <Eyebrow orange>Your current lesson</Eyebrow>
          <div className="up-n">Lesson {pad(L.n)}</div>
          <h2 className="h-l">{L.title}</h2>
          <p className="sub-m">{L.subtitle}</p>
          <div className="up-p">“{firstSentence(L.principle)}”</div>
          <Link href={`/method/curriculum/${L.n}`} className="btn btn-k"><Icon name="play" size={14} /> Open handout</Link>
        </section>

        <TheEight />
      </div>
    </>
  );
}

/** The mark · The Method, plus the 8 Foundation step tiles. Coach version adds client counts and the curriculum link. */
function TheEight({ showCounts }: { showCounts?: boolean }) {
  return (
    <section className="card">
      <div className="eight">
        <div className="eight-mark">
          <Image src="/brand/mark.png" alt="Timaci mark: a number 8 formed by two hearts coming together" width={388} height={332} />
          <span className="e1">Balance</span>
          <span className="e2">Union</span>
          <span className="e3">Karma</span>
          <span className="e4">Prosperity</span>
        </div>
        <div className="eight-copy">
          <Eyebrow orange>The mark · The Method</Eyebrow>
          <h2 className="h-l">Two hearts.<br />One 8.</h2>
          <p>
            The Timaci mark is the number 8, made from two hearts coming together. It stands for balance, prosperity and
            karma: two people meeting to build a beautiful union. That&apos;s why the Method has eight steps.
          </p>
          {showCounts && <Link href="/method/curriculum" className="lnk" style={{ marginTop: 16 }}>Full curriculum <Icon name="arrow" size={14} /></Link>}
        </div>
      </div>
      <div className="steps8">
        {LESSONS.slice(0, 8).map((l) => {
          const count = SAMPLE_CLIENTS.filter((c) => c.lesson === l.n).length;
          return (
            <Link key={l.n} href={`/method/curriculum/${l.n}`} className="s8">
              <div className="s8-n">{l.n}</div>
              <div className="s8-t">{l.title}</div>
              {showCounts && count > 0 && <div className="s8-c" title={`${count} client${count > 1 ? "s" : ""} on this step`}>{count}</div>}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
