"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { createContext, useContext, useState, useTransition } from "react";
import { publishGrowthProfile, saveGrowthProfile } from "@/app/(portal)/grow/actions";
import type { Growth, GrowthProfile } from "@/lib/growth-repo";
import { PACKAGES, clampPrice, formatPrice, priceStep, sanitizePackages, type PackageSettings } from "@/lib/pricing";
import { hasUnpublishedChanges, profileChecklist } from "@/lib/profile-rules";
import { SAMPLE_PROFILE_COPY } from "@/lib/sample";
import { SampleLabel } from "../SampleLabel";
import { Icon } from "../Icon";
import { ProgressRing } from "../ProgressRing";
import { Eyebrow } from "../ui";
import { useLocalJSON } from "../useLocalJSON";

const LIMITS = { headline: 120, niche: 200, story: 2000 };

type Ctx = { mode: "demo" | "live"; initial: Growth | null };
const GrowthProfileCtx = createContext<Ctx>({ mode: "demo", initial: null });
export function GrowthProfileProvider({ mode, initial, children }: Ctx & { children: React.ReactNode }) {
  return <GrowthProfileCtx.Provider value={{ mode, initial }}>{children}</GrowthProfileCtx.Provider>;
}

/** Sample copy from the design prototype (demo mode and new coaches). */
export const SAMPLE_PROFILE: GrowthProfile = {
  ...SAMPLE_PROFILE_COPY,
  packages: sanitizePackages(
    Object.fromEntries(PACKAGES.map((p) => [p.id, { on: ["strategy", "clarity", "foundation"].includes(p.id), price: ({ strategy: 200, clarity: 1295, foundation: 3200, launch: 4800 } as Record<string, number>)[p.id] ?? p.min }])),
  ),
};

type Photo = { hasPhoto: boolean; url: string | null; add: () => void; demo: boolean };
type Published = { profile: GrowthProfile & { photoUrl: string | null }; at: string } | null;

/** Profile & Packages: edits save as a draft; "Publish to timaci.pro" is a separate step. */
export function ProfileBuilder() {
  const { mode } = useContext(GrowthProfileCtx);
  return mode === "live" ? <LivePhoto /> : <DemoPhoto />;
}

/** Live: the coach's photo is their account (Clerk) profile image. */
function LivePhoto() {
  const { user } = useUser();
  const clerk = useClerk();
  const hasPhoto = Boolean(user?.hasImage);
  return <Builder photo={{ hasPhoto, url: hasPhoto ? user!.imageUrl : null, add: () => clerk.openUserProfile(), demo: false }} />;
}

/** Demo: a sample photo can be toggled on to show the 100% state. */
function DemoPhoto() {
  const [on, setOn] = useLocalJSON<boolean>("gyp-demo-photo", false);
  return <Builder photo={{ hasPhoto: on, url: on ? "/brand/mark.png" : null, add: () => setOn(!on), demo: true }} />;
}

function Builder({ photo }: { photo: Photo }) {
  const { mode, initial } = useContext(GrowthProfileCtx);
  const [demoDraft, setDemoDraft] = useLocalJSON<GrowthProfile>("gyp-profile-v2", SAMPLE_PROFILE);
  const [demoPublished, setDemoPublished] = useLocalJSON<Published>("gyp-profile-published", null);
  const [edits, setEdits] = useState<GrowthProfile | null>(null);
  /** The draft as last saved in this session (the server's copy, returned by the save). */
  const [lastSaved, setLastSaved] = useState<GrowthProfile | null>(null);
  const [livePublished, setLivePublished] = useState<Published>(
    initial?.published ? { profile: initial.published, at: initial.publishedAt! } : null,
  );
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  // The saved draft (server or this browser), plus any unsaved edits on top (live only).
  const saved: GrowthProfile = mode === "live"
    ? lastSaved ?? (initial ? { headline: initial.headline, niche: initial.niche, story: initial.story, packages: initial.packages } : SAMPLE_PROFILE)
    : { ...demoDraft, packages: sanitizePackages(demoDraft.packages) };
  const v = edits ?? saved;
  const dirty = mode === "live" && edits !== null;
  const published = mode === "live" ? livePublished : demoPublished;

  const update = (next: GrowthProfile) => {
    setMsg(null);
    if (mode === "demo") setDemoDraft(next); // demo drafts save as you type, in this browser
    else setEdits(next);
  };
  const setField = (k: "headline" | "niche" | "story", value: string) => update({ ...v, [k]: value.slice(0, LIMITS[k]) });
  const setPkg = (id: string, patch: Partial<PackageSettings[string]>) => {
    const pkg = PACKAGES.find((p) => p.id === id)!;
    const next = { ...v.packages[id], ...patch };
    next.price = clampPrice(pkg, next.price);
    update({ ...v, packages: { ...v.packages, [id]: next } });
  };

  const check = profileChecklist(v, photo.hasPhoto);
  // Fields still holding the sample copy every new coach starts with.
  const isSample = (k: keyof typeof SAMPLE_PROFILE_COPY) => v[k].trim() === SAMPLE_PROFILE_COPY[k];
  const anySample = isSample("headline") || isSample("niche") || isSample("story");
  const sampleText = <SampleLabel text="Sample text: replace with your own" title="Sample copy every new profile starts with" />;
  const changed = hasUnpublishedChanges(saved, published?.profile ?? null, photo.url);
  const canPublish = check.complete && !dirty && changed && !pending;

  const saveDraft = () =>
    start(async () => {
      const r = await saveGrowthProfile(v);
      if (r.ok) { setLastSaved(r.value); setEdits(null); setMsg({ ok: true, text: published ? "Draft saved. Publish to update timaci.pro." : "Draft saved. Not published yet." }); }
      else setMsg({ ok: false, text: r.error });
    });
  const publish = () => {
    if (mode === "demo") {
      setDemoPublished({ profile: { ...saved, photoUrl: photo.url }, at: new Date().toISOString() });
      setMsg({ ok: true, text: "Published (demo, this browser only)." });
      return;
    }
    start(async () => {
      const r = await publishGrowthProfile();
      if (r.ok) { setLivePublished({ profile: r.value.published, at: r.value.publishedAt }); setMsg({ ok: true, text: "Published." }); }
      else setMsg({ ok: false, text: r.error });
    });
  };

  const offered = PACKAGES.filter((p) => v.packages[p.id]?.on);
  const when = published ? new Date(published.at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : null;
  const status = !published
    ? "Not published yet."
    : changed || dirty
      ? `Published ${when}. Your draft has changes that aren't published.`
      : `Published ${when}. Up to date.`;

  return (
    <>
      <div className="row-h">
        <div><Eyebrow orange>timaci.pro directory listing</Eyebrow><h1 className="h-l">Profile & Packages</h1></div>
        <div className="g-prog">
          <ProgressRing value={check.done / check.total} size={52} stroke={5} />
          <div><b>{check.percent}% complete</b><span>{check.complete ? "Ready to publish" : `Missing: ${check.items.filter((i) => !i.done).map((i) => i.label.toLowerCase()).join(", ")}`}</span></div>
        </div>
      </div>
      <div className="pb">
        <div className="pb-form">
          <section className="card">
            <div className="card-h"><h2 className="h-s">Photo</h2><span className="muted sm">Required to publish</span></div>
            <div className="pb-photo">
              <div className="pb-photo-img">
                {photo.url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={photo.url} alt="Your profile photo" />
                  : <span className="mono">No photo</span>}
              </div>
              <div>
                <p className="muted sm">{photo.demo ? "Demo: toggle a sample photo." : "Your photo is your account picture. Use a warm, well-lit photo that looks like you on a Strategy Session."}</p>
                <button type="button" className="btn btn-g" onClick={photo.add}>{photo.hasPhoto ? (photo.demo ? "Remove sample photo" : "Change photo") : (photo.demo ? "Add sample photo" : "Add your photo")}</button>
              </div>
            </div>
          </section>
          <section className="card">
            <div className="card-h"><h2 className="h-s">Positioning</h2><span className="muted sm">Lessons 01–02</span></div>
            <label className="fl"><span>Headline: the outcome, not your title {isSample("headline") && sampleText}</span><input value={v.headline} maxLength={LIMITS.headline} onChange={(e) => setField("headline", e.target.value)} /></label>
            <label className="fl"><span>Who you serve {isSample("niche") && sampleText}</span><input value={v.niche} maxLength={LIMITS.niche} onChange={(e) => setField("niche", e.target.value)} /></label>
            <label className="fl"><span>Your story {isSample("story") && sampleText}</span><textarea rows={5} value={v.story} maxLength={LIMITS.story} onChange={(e) => setField("story", e.target.value)} /></label>
          </section>
          <section className="card">
            <div className="card-h"><h2 className="h-s">My Packages</h2><span className="muted sm">Licensed price ranges · Lesson 03</span></div>
            {PACKAGES.map((p) => {
              const s = v.packages[p.id];
              return (
                <div key={p.id} className={"pkr" + (s.on ? " on" : "")}>
                  <button type="button" className="pk-b" role="checkbox" aria-checked={s.on} aria-label={`Offer ${p.name}`} onClick={() => setPkg(p.id, { on: !s.on })}>
                    {s.on && <Icon name="check" size={12} />}
                  </button>
                  <div className="pkr-n"><b>{p.name}</b><span>Range {formatPrice(p, p.min)} – {formatPrice(p, p.max)} · {p.sessions}</span></div>
                  <input type="range" min={p.min} max={p.max} step={priceStep(p)} value={s.price} disabled={!s.on}
                    aria-label={`${p.name} price`} aria-valuetext={formatPrice(p, s.price)}
                    onChange={(e) => setPkg(p.id, { price: Number(e.target.value) })} />
                  <div className="pkr-v">{formatPrice(p, s.price)}</div>
                </div>
              );
            })}
            <p className="muted sm" style={{ marginTop: 12 }}>Prices stay inside your license range. Nothing is charged from here.</p>
          </section>

          <section className="card pb-pub">
            <div className="pb-save">
              {mode === "live" && (
                <button type="button" className="btn btn-g" onClick={saveDraft} disabled={pending || !dirty}>{pending && dirty ? "Saving…" : dirty ? "Save draft" : "Draft saved"}</button>
              )}
              <button type="button" className="btn btn-p" onClick={publish} disabled={!canPublish}>Publish to timaci.pro</button>
            </div>
            <p className="pb-status" role="status">{status}</p>
            {msg && <p className={"form-msg" + (msg.ok ? "" : " err")} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
            <p className="muted sm">
              {mode === "demo" ? "Demo mode: your draft saves in this browser as you type. " : "Edits save as a draft. "}
              Publishing records the version timaci.pro shows; the live directory connection isn&apos;t set up yet.
              {!check.complete && " Complete your profile (including the photo) to publish."}
              {dirty && " Save your draft before publishing."}
            </p>
          </section>
        </div>

        <div className="pb-prev">
          <div className="pb-prev-k mono">Preview · draft {anySample && <SampleLabel text="Contains sample text" />}</div>
          <div className="pv">
            <div className="pv-top"><Image src="/brand/mark.png" alt="" width={26} height={22} /><span>Timaci Licensed Professional</span></div>
            <div className="pv-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo.url ? <img src={photo.url} alt="" /> : "Coach photo"}
            </div>
            <h3 className="pv-h">{v.headline || "Your headline"}</h3>
            <div className="pv-n">{v.niche}</div>
            <p className="pv-s">{v.story}</p>
            <div className="pv-pk">
              {offered.map((p, i) => (
                <div key={p.id} className={"pv-p" + (i === 0 ? " first" : "")}><span>{p.name}</span><b>{formatPrice(p, v.packages[p.id].price)}</b></div>
              ))}
            </div>
            <span className="btn btn-p pv-cta" aria-hidden="true">Book a Strategy Session</span>
          </div>
        </div>
      </div>
    </>
  );
}
