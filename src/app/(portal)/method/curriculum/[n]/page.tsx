import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { LessonBlocks } from "@/components/LessonBlocks";
import { LessonView, type LessonSection } from "@/components/LessonView";
import { Eyebrow, Motif } from "@/components/ui";
import { toHandout } from "@/lib/handout";
import { CLIENT_SECTIONS, LESSONS, SECTION_META, lessonByN, pad, phaseOf, toolFor } from "@/lib/method";

type Props = { params: Promise<{ n: string }> };

export function generateStaticParams() {
  return LESSONS.map((l) => ({ n: String(l.n) }));
}

function load(raw: string) {
  const n = Number(raw);
  const lesson = Number.isInteger(n) ? lessonByN(n) : undefined;
  const phase = lesson && phaseOf(lesson.n);
  return lesson && phase ? { lesson, phase } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = load((await params).n);
  return { title: found ? `Lesson ${pad(found.lesson.n)} · ${found.lesson.title} · timaci.pro` : "Lesson not found" };
}

export default async function LessonPage({ params }: Props) {
  const found = load((await params).n);
  if (!found) notFound();
  const { lesson: l, phase: ph } = found;
  const n = l.n;
  const tool = toolFor(n);

  const sections: LessonSection[] = SECTION_META.filter(([k]) => l.sections[k]?.length).map(([k, label]) => {
    const lines = l.sections[k]!;
    const client = CLIENT_SECTIONS.includes(k);
    return {
      key: k,
      label,
      client,
      body: <LessonBlocks lines={lines} />,
      handoutBody: client ? <LessonBlocks lines={toHandout(n, k, lines)} /> : undefined,
    };
  });

  const hero = (
    <div className="ls-hero">
      <div className="ls-hero-in">
        <Link href="/method/curriculum" className="ls-back"><Icon name="back" size={16} /> Curriculum</Link>
        <div className="ls-num-big" aria-hidden="true">{pad(n)}</div>
        <div>
          <Eyebrow orange>Phase {ph.id} · {ph.name}</Eyebrow>
          <h1 className="h-xl"><span className="sr-only">Lesson {n}: </span>{l.title}</h1>
          <div className="ls-sub-t">{l.subtitle}</div>
        </div>
      </div>
      {l.transform[0] && (
        <div className="ls-tf">
          <div className="tf">
            <div className="tf-f"><span>From</span>{l.transform[0][0]}</div>
            <div className="tf-arrow"><Icon name="arrow" size={22} /></div>
            <div className="tf-t"><span>To</span>{l.transform[0][1]}</div>
          </div>
        </div>
      )}
    </div>
  );

  const transformation =
    l.transform.length > 1 ? (
      <section className="ls-sec">
        <div className="ls-sec-h"><span className="ls-sec-n">↔</span><h2 className="h-m">Transformation</h2></div>
        <div className="tf-list">
          {l.transform.map(([f, t], i) => (
            <div key={i} className="tf-row">
              <div className="tf-f2">{f}</div>
              <Icon name="arrow" size={16} />
              <div className="tf-t2">{t}</div>
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const principle = (
    <section id="s-principle" className="principle">
      <Image src="/brand/mark.png" alt="" width={64} height={55} />
      <Eyebrow orange>Timaci Principle</Eyebrow>
      <p>{l.principle}</p>
      <Motif />
    </section>
  );

  const tocExtras = (
    <>
      {tool && (
        <Link href="/method/toolkit" className="ls-tool">
          <div className="ls-tool-k">Worksheet</div>
          <div className="ls-tool-n">{tool.name}</div>
          <div className="ls-tool-s">{tool.full}</div>
          <Icon name="arrow" size={16} />
        </Link>
      )}
      <div className="ls-nav">
        {n > 1 && <Link href={`/method/curriculum/${n - 1}`}><Icon name="back" size={14} /> {pad(n - 1)}</Link>}
        {n < LESSONS.length && <Link href={`/method/curriculum/${n + 1}`} className="next">{pad(n + 1)} <Icon name="arrow" size={14} /></Link>}
      </div>
    </>
  );

  return (
    <LessonView
      crumbs={[
        { label: "Curriculum", href: "/method/curriculum" },
        { label: `Phase ${ph.id} · ${ph.name}` },
        { label: `Lesson ${pad(n)}` },
      ]}
      hero={hero}
      sections={sections}
      transformation={transformation}
      principle={principle}
      tocExtras={tocExtras}
    />
  );
}
