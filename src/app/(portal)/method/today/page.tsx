import Image from "next/image";
import Link from "next/link";
import { ByRole, ViewerFirstName } from "@/components/ByRole";
import { Greeting, TodayDate } from "@/components/clock";
import { Icon } from "@/components/Icon";
import { Eyebrow, Pill, STAGE_TONE, TopBar } from "@/components/ui";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCoupleForUser } from "@/lib/couples-repo";
import { getDb } from "@/db";
import { linkClientAccount, listClients, ownClientRecord } from "@/lib/clients-repo";
import { getViewer, isLive } from "@/lib/live";
import { LESSONS, lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS, SAMPLE_CLIENT_USER, SAMPLE_COACH, nextLong, nextMinutes } from "@/lib/sample";
import { UpNext } from "@/components/UpNext";

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const countWord = (n: number) => NUMBER_WORDS[n] ?? String(n);
const firstSentence = (s: string) => s.split(".")[0] + ".";

export default function TodayPage() {
  if (!isLive()) {
    const me = SAMPLE_CLIENT_USER;
    return (
      <ByRole
        coach={<CoachToday {...sampleCoachData()} />}
        client={<ClientToday firstName={me.name.split(" ")[0]} lesson={me.lesson} identity={me.status} lede={`Your next session is ${nextLong(me.next)}. Read the handout before you meet.`} />}
      />
    );
  }
  return (
    <ByRole
      coach={<Suspense fallback={null}><LiveCoachToday /></Suspense>}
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
  // Partners in a couple live in the Couples Program.
  if (record && (await getCoupleForUser(db, v.userId))) redirect("/couples");
  return (
    <ClientToday
      firstName={u?.firstName || record?.name.split(" ")[0] || "there"}
      lesson={record?.currentLesson ?? 1}
      identity={record?.identity ?? "Ready"}
      lede={record ? "Read your lesson handout before your next session with your coach." : "Your coach hasn't added you to their roster yet. You can start with Lesson 01."}
    />
  );
}

/** day: 0 = today, 1 = tomorrow; minutes after midnight; when: "today at 10:00" */
type TodaySession = { id: string; href: string; time: string; initials: string; name: string; lesson: number; stage: string; when: string; day: number; minutes: number };
type CoachTodayData = {
  firstName: React.ReactNode;
  /** Today's and upcoming sessions; the list shows today's, Up next picks the first not yet started */
  sessions: TodaySession[];
  stats: { active: number; believers: number; total: number; exclusive: number };
  lede: string;
  stepCounts: Record<number, number>;
  hasClients: boolean;
};

/** Demo: the labelled sample practice from the design prototype. */
function sampleCoachData(): CoachTodayData {
  const sessions = SAMPLE_CLIENTS.map((c) => ({
    id: c.id, href: `/method/clients/${c.id}`, time: c.next.time, initials: c.initials, name: c.name,
    lesson: c.lesson, stage: c.stage, when: nextLong(c.next), day: c.next.day, minutes: nextMinutes(c.next),
  }));
  return {
    firstName: SAMPLE_COACH.firstName,
    sessions,
    stats: { active: SAMPLE_CLIENTS.length, believers: SAMPLE_CLIENTS.filter((c) => c.status === "Believer").length, total: SAMPLE_CLIENTS.length, exclusive: 3 },
    lede: "Two clients are at the Kiskii stage. One couple needs to revisit Rencya: Money.",
    stepCounts: countBy(SAMPLE_CLIENTS.map((c) => c.lesson)),
    hasClients: true,
  };
}

/** Live: this coach's own roster (admins: everyone's). No sample data. */
async function LiveCoachToday() {
  const v = await getViewer();
  if (!v || (v.role !== "coach" && v.role !== "admin")) return null;
  const roster = await listClients(getDb(), v);
  const joined = roster.filter((c) => c.clientUserId).length;
  return (
    <CoachToday
      firstName={<ViewerFirstName fallback="Coach" />}
      // Sessions come from GoHighLevel bookings, which aren't connected yet.
      sessions={[]}
      stats={{
        active: joined,
        believers: roster.filter((c) => c.identity === "Believer").length,
        total: roster.length,
        exclusive: 0, // not tracked yet
      }}
      lede={roster.length === 0
        ? "Your roster is empty. Invite your first client to get started."
        : `${roster.length} client${roster.length === 1 ? "" : "s"} on your roster${roster.length > joined ? `, ${roster.length - joined} still to accept their invite` : ""}.`}
      stepCounts={countBy(roster.map((c) => c.currentLesson))}
      hasClients={roster.length > 0}
    />
  );
}

const countBy = (xs: number[]) => xs.reduce<Record<number, number>>((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {});

function CoachToday({ firstName, sessions: all, stats, lede, stepCounts, hasClients }: CoachTodayData) {
  const ordered = [...all].sort((a, b) => a.day - b.day || a.minutes - b.minutes);
  const sessions = ordered.filter((x) => x.day === 0);
  return (
    <>
      <TopBar
        crumbs={[{ label: "Today" }]}
        right={<Link href="/method/clients" className="btn btn-p"><Icon name="plus" size={16} /> New client</Link>}
      />
      <div className="pg-in">
        <section className="hero">
          <div>
            <Eyebrow orange><TodayDate /></Eyebrow>
            <h1 className="h-xl">
              <Greeting />, {firstName}.<br />
              <span className="grad-t">{countWord(sessions.length)} session{sessions.length === 1 ? "" : "s"} today.</span>
            </h1>
            <p className="lede">{lede}</p>
          </div>
          <div className="hero-stats">
            <div className="st"><div className="st-v">{stats.active}</div><div className="st-k">Active clients</div></div>
            <div className="st"><div className="st-v">{stats.believers}<small>/{stats.total}</small></div><div className="st-k">Timaci Believers</div></div>
            <div className="st"><div className="st-v">{stats.exclusive}</div><div className="st-k">Exclusive this quarter</div></div>
          </div>
        </section>

        <div className="grid-2">
          <section className="card">
            <div className="card-h">
              <h2 className="h-s">Sessions</h2>
              <Link href="/method/clients" className="lnk">All clients <Icon name="arrow" size={14} /></Link>
            </div>
            {sessions.length ? (
              <div className="sess">
                {sessions.map((c) => (
                  <Link key={c.id} href={c.href} className="sess-row">
                    <div className="sess-t">{c.time}</div>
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
            ) : (
              <p className="muted">No sessions scheduled. Sessions will appear here once bookings are connected.</p>
            )}
          </section>

          <UpNext
            candidates={ordered.map((x) => {
              const L = lessonByN(x.lesson)!;
              return {
                key: x.id, day: x.day, minutes: x.minutes,
                node: (
                  <section className="card card-feat">
                    <Eyebrow orange>Up next · Prepare</Eyebrow>
                    <div className="up-n">Lesson {pad(L.n)}</div>
                    <h2 className="h-l">{L.title}</h2>
                    <p className="sub-m">{L.subtitle}. With {x.name}, {x.when}.</p>
                    <div className="up-p">“{firstSentence(L.principle)}”</div>
                    <Link href={`/method/curriculum/${L.n}`} className="btn btn-k"><Icon name="play" size={14} /> Open lesson plan</Link>
                  </section>
                ),
              };
            })}
            empty={
              <section className="card card-feat">
                <Eyebrow orange>Up next</Eyebrow>
                <h2 className="h-l">Nothing scheduled.</h2>
                <p className="sub-m">{hasClients ? "Prepare from your clients' current lessons." : "Invite a client to start their program."}</p>
                <Link href="/method/clients" className="btn btn-k"><Icon name={hasClients ? "users" : "plus"} size={14} /> {hasClients ? "Open Clients" : "Invite a client"}</Link>
              </section>
            }
          />
        </div>

        <TheEight stepCounts={stepCounts} />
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
function TheEight({ stepCounts }: { stepCounts?: Record<number, number> }) {
  const showCounts = Boolean(stepCounts);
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
          const count = stepCounts?.[l.n] ?? 0;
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
