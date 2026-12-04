import Image from "next/image";
import { Icon } from "@/components/Icon";
import { RoleGate } from "@/components/role";
import { SampleLabel } from "@/components/SampleLabel";
import { Eyebrow, TopBar } from "@/components/ui";
import { SAMPLE_COACH } from "@/lib/sample";

type LevelState = "done" | "active" | "todo";

const LEVELS: { n: string; title: string; desc: string; state: LevelState }[] = [
  { n: "I", title: "Timaci Certified Coach", desc: "Complete all 20 lessons, pass the Method assessment, deliver 3 observed sessions.", state: "done" },
  { n: "II", title: "Timaci Licensed Matchmaker", desc: "Run Kiskii and Rencya with clients. 10 client cases logged. Peer review.", state: "active" },
  { n: "III", title: "Timaci Master Trainer", desc: "Train and certify new coaches. By invitation.", state: "todo" },
];

export default function LicensePage() {
  const lic = SAMPLE_COACH.license;
  const crumbs = [{ label: "License" }];
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <section className="lic">
          <div className="lic-l">
            <Eyebrow orange>Credential</Eyebrow> <SampleLabel text="Sample license" title="Sample license details, not your real license" />
            <h1 className="h-xl">Timaci<br />Licensed.</h1>
            <p className="sub-m">
              You&apos;re licensed to teach a structured, proven eight-stage relationship framework. Your credential tells
              clients the Method is delivered exactly as designed.
            </p>
            <div className="lic-id">
              <div><span>License no.</span><b>{lic.no}</b></div>
              <div><span>Issued</span><b>{lic.issued}</b></div>
              <div><span>Level</span><b>{lic.level}</b></div>
            </div>
          </div>
          <div className="lic-badge">
            <Image src="/brand/logo-licensed.png" alt="Timaci Licensed" width={1254} height={1254} />
          </div>
        </section>

        <section className="card">
          <div className="card-h"><h2 className="h-s">Certification path</h2><SampleLabel text="Sample progress" title="Sample progress, not your real certification status" /></div>
          <div className="path">
            {LEVELS.map((l) => (
              <div key={l.n} className={`path-c path-${l.state}`}>
                <div className="path-n">{l.n}</div>
                <div className="path-t">{l.title}</div>
                <p>{l.desc}</p>
                <div className="path-s">
                  {l.state === "done" && (<><Icon name="check" size={14} /> Achieved</>)}
                  {l.state === "active" && (<>{lic.casesLogged} of {lic.casesRequired} cases logged</>)}
                  {l.state === "todo" && (<><Icon name="lock" size={14} /> Locked</>)}
                </div>
                {l.state === "active" && <div className="bar"><i style={{ width: `${(lic.casesLogged / lic.casesRequired) * 100}%` }} /></div>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </RoleGate>
  );
}
