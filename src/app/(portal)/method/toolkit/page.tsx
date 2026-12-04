import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Eyebrow, TopBar } from "@/components/ui";
import { pad } from "@/lib/method";
import { TOOLS } from "@/lib/tools";

// Open to all roles: clients fill in these worksheets themselves.
export default function ToolkitPage() {
  return (
    <>
      <TopBar crumbs={[{ label: "Client Toolkit" }]} />
      <div className="pg-in">
        <section className="cur-hero">
          <div>
            <Eyebrow orange>The Timaci Method · Exercises</Eyebrow>
            <h1 className="h-xl">The Client Toolkit</h1>
          </div>
          <p className="lede">The eight worksheets from the Method, each linked to its lesson. Fill one in live with a client, or send it as homework.</p>
        </section>
        <div className="tk">
          {TOOLS.map((t, i) => (
            <Link key={t.id} href={`/method/toolkit/${t.id}`} className={"tk-c" + (i === 0 ? " tk-feat" : "")}>
              <div className="tk-top"><span className="mono">Exercise {pad(i + 1)}</span><span className="mono">Lesson {pad(t.lesson)}</span></div>
              <div className="tk-n">{t.name}</div>
              <div className="tk-f">{t.full}</div>
              <div className="tk-r"><span>{t.rule}</span><Icon name="arrow" size={16} /></div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
