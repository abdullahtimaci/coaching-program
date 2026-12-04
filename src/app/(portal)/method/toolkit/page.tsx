import Link from "next/link";
import { ByRole } from "@/components/ByRole";
import { Icon } from "@/components/Icon";
import { Eyebrow, TopBar } from "@/components/ui";
import { pad } from "@/lib/method";
import { TOOLS } from "@/lib/tools";

// Open to all roles. Coaches see the toolkit they use with clients; clients see their own worksheets.
export default function ToolkitPage() {
  return (
    <>
      <ByRole
        coach={
          <>
            <TopBar crumbs={[{ label: "Client Toolkit" }]} />
            <div className="pg-in tk-hero">
              <section className="cur-hero">
                <div>
                  <Eyebrow orange>The Timaci Method · Exercises</Eyebrow>
                  <h1 className="h-xl">The Client Toolkit</h1>
                </div>
                <p className="lede">The eight worksheets from the Method, each linked to its lesson. Fill one in live with a client, or send it as homework.</p>
              </section>
            </div>
          </>
        }
        client={
          <>
            <TopBar crumbs={[{ label: "My Worksheets" }]} />
            <div className="pg-in tk-hero">
              <section className="cur-hero">
                <div>
                  <Eyebrow orange>The Timaci Method · Your worksheets</Eyebrow>
                  <h1 className="h-xl">My Worksheets</h1>
                </div>
                <p className="lede">Eight worksheets, one for each step of the Method. Work through them at your own pace; your answers save as you go.</p>
              </section>
            </div>
          </>
        }
      />
      <div className="pg-in tk-list">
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
