import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/grow/CopyButton";
import { PlaybookDoneButton } from "@/components/grow/Playbook";
import { Icon } from "@/components/Icon";
import { RoleGate } from "@/components/role";
import { DraftNote, Eyebrow, Motif, TopBar } from "@/components/ui";
import { GROW_LESSONS, growLesson, growModule } from "@/lib/grow-data";
import { pad } from "@/lib/method";

type Props = { params: Promise<{ n: string }> };

export function generateStaticParams() {
  return GROW_LESSONS.map((l) => ({ n: String(l.n) }));
}

const find = (raw: string) => {
  const n = Number(raw);
  const l = Number.isInteger(n) ? growLesson(n) : undefined;
  const m = l && growModule(l.n);
  return l && m ? { l, m } : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = find((await params).n);
  return { title: f ? `Playbook ${pad(f.l.n)} · ${f.l.title} · timaci.pro` : "Lesson not found" };
}

export default async function GrowLessonPage({ params }: Props) {
  const f = find((await params).n);
  if (!f) notFound();
  const { l, m } = f;
  const n = l.n;
  const crumbs = [
    { label: "Grow Your Practice", href: "/grow" },
    { label: "Playbook", href: "/grow/playbook" },
    { label: `Module ${m.id} · ${m.name}` },
    { label: `Lesson ${pad(n)}` },
  ];

  const sections: [string, string, React.ReactNode][] = [
    ["objective", "Objective", <p key="o" className="ls-p ls-obj">{l.objective}</p>],
    ["teaching", "Key Teaching", l.teaching.map((t, i) => <p key={i} className="ls-p">{t}</p>)],
    ["steps", "Step by Step", (
      <ol key="s" className="ls-ol">
        {l.steps.map((s, i) => <li key={i}><span className="ls-num">{i + 1}</span><div className="ls-li">{s}</div></li>)}
      </ol>
    )],
    ["script", "Say It Like This", (
      <div key="sc" className="g-script">
        <blockquote className="ls-q">{l.script}</blockquote>
        <CopyButton text={l.script.replace(/[“”]/g, "")} label="Copy script" />
      </div>
    )],
    ["assignment", "Your Assignment", (
      <div key="a" className="g-assign">
        <p>{l.assignment}</p>
        <div className="g-assign-m"><span>Success measure</span><b>{l.metric}</b></div>
      </div>
    )],
  ];

  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="ls-hero">
        <div className="ls-hero-in">
          <Link href="/grow/playbook" className="ls-back"><Icon name="back" size={16} /> Playbook</Link>
          <div className="ls-num-big" aria-hidden="true">{pad(n)}</div>
          <div>
            <Eyebrow orange>Grow Your Practice · Module {m.id} · {m.name}</Eyebrow>
            <h1 className="h-xl"><span className="sr-only">Playbook lesson {n}: </span>{l.title}</h1>
            <div className="ls-sub-t">{l.subtitle}</div>
          </div>
        </div>
        <div className="ls-tf">
          <div className="tf">
            <div className="tf-f"><span>From</span>{l.transform[0]}</div>
            <div className="tf-arrow"><Icon name="arrow" size={22} /></div>
            <div className="tf-t"><span>To</span>{l.transform[1]}</div>
          </div>
        </div>
      </div>
      <div className="ls-body">
        <nav className="ls-toc" aria-label="In this lesson">
          <div className="ls-toc-k">In this lesson</div>
          {sections.map(([id, label], i) => <a key={id} href={`#g-${id}`}><span>{pad(i + 1)}</span>{label}</a>)}
          <a href="#g-principle"><span>{pad(sections.length + 1)}</span>Growth Principle</a>
          <Link href="/grow/scripts" className="ls-tool">
            <div className="ls-tool-k">Tool</div>
            <div className="ls-tool-n">Script Library</div>
            <div className="ls-tool-s">Replies, objections, posts</div>
            <Icon name="arrow" size={16} />
          </Link>
          <PlaybookDoneButton n={n} />
          <div className="ls-nav">
            {n > 1 && <Link href={`/grow/playbook/${n - 1}`}><Icon name="back" size={14} /> {pad(n - 1)}</Link>}
            {n < GROW_LESSONS.length && <Link href={`/grow/playbook/${n + 1}`} className="next">{pad(n + 1)} <Icon name="arrow" size={14} /></Link>}
          </div>
        </nav>
        <article className="ls-art">
          <DraftNote />
          {sections.map(([id, label, body], i) => (
            <section key={id} id={`g-${id}`} className="ls-sec">
              <div className="ls-sec-h"><span className="ls-sec-n">{pad(i + 1)}</span><h2 className="h-m">{label}</h2></div>
              <div className="ls-sec-b">{body}</div>
            </section>
          ))}
          <section id="g-principle" className="principle">
            <Image src="/brand/mark.png" alt="" width={64} height={55} />
            <Eyebrow orange>Growth Principle</Eyebrow>
            <p>{l.principle}</p>
            <Motif />
          </section>
        </article>
      </div>
    </RoleGate>
  );
}
