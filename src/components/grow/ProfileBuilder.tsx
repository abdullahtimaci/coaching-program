"use client";

import Image from "next/image";
import { createContext, useContext, useState, useTransition } from "react";
import { saveGrowthProfile } from "@/app/(portal)/grow/actions";
import type { GrowthProfile } from "@/lib/growth-repo";
import { PACKAGES, clampPrice, formatPrice, priceStep, sanitizePackages, type PackageSettings } from "@/lib/pricing";
import { Icon } from "../Icon";
import { ProgressRing } from "../ProgressRing";
import { Eyebrow } from "../ui";
import { useLocalJSON } from "../useLocalJSON";

const LIMITS = { headline: 120, niche: 200, story: 2000 };

type Ctx = { mode: "demo" | "live"; initial: GrowthProfile | null };
const GrowthProfileCtx = createContext<Ctx>({ mode: "demo", initial: null });
export function GrowthProfileProvider({ mode, initial, children }: Ctx & { children: React.ReactNode }) {
  return <GrowthProfileCtx.Provider value={{ mode, initial }}>{children}</GrowthProfileCtx.Provider>;
}

/** Sample copy from the design prototype (demo mode and new coaches). */
export const SAMPLE_PROFILE: GrowthProfile = {
  headline: "Transform your inner beauty into lasting love.",
  niche: "Women dating in midlife who want alignment, not just chemistry.",
  story:
    "As a woman dating in midlife, I know how hard it can be to find genuine love. Through the Timaci Method™, I help clients get clear on what they truly want and recognize alignment beyond chemistry.",
  packages: sanitizePackages(
    Object.fromEntries(PACKAGES.map((p) => [p.id, { on: ["strategy", "clarity", "foundation"].includes(p.id), price: ({ strategy: 200, clarity: 1295, foundation: 3200, launch: 4800 } as Record<string, number>)[p.id] ?? p.min }])),
  ),
};

/** Profile & Packages builder with a live preview. Prices are locked to the licensed ranges. */
export function ProfileBuilder() {
  const { mode, initial } = useContext(GrowthProfileCtx);
  const [stored, setStored] = useLocalJSON<GrowthProfile>("gyp-profile-v2", SAMPLE_PROFILE);
  const [draft, setDraft] = useState<GrowthProfile | null>(null);
  const [saved, setSaved] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const base = mode === "live" ? initial ?? SAMPLE_PROFILE : { ...stored, packages: sanitizePackages(stored.packages) };
  const v = draft ?? base;
  const dirty = draft !== null;

  const update = (next: GrowthProfile) => {
    setSaved(null);
    if (mode === "demo") { setStored(next); return; }
    setDraft(next);
  };
  const setField = (k: "headline" | "niche" | "story", value: string) => update({ ...v, [k]: value.slice(0, LIMITS[k]) });
  const setPkg = (id: string, patch: Partial<PackageSettings[string]>) => {
    const pkg = PACKAGES.find((p) => p.id === id)!;
    const cur = v.packages[id];
    const next = { ...cur, ...patch };
    next.price = clampPrice(pkg, next.price);
    update({ ...v, packages: { ...v.packages, [id]: next } });
  };
  const save = () =>
    start(async () => {
      const r = await saveGrowthProfile(v);
      if (r.ok) { setDraft(null); setSaved({ ok: true, text: "Saved to your account." }); }
      else setSaved({ ok: false, text: r.error });
    });

  const offered = PACKAGES.filter((p) => v.packages[p.id]?.on);
  const filled = [v.headline, v.niche, v.story].filter((x) => x.trim().length > 10).length + (offered.length >= 3 ? 1 : 0) + 1;

  return (
    <>
      <div className="row-h">
        <div><Eyebrow orange>timaci.pro directory listing</Eyebrow><h1 className="h-l">Profile & Packages</h1></div>
        <div className="g-prog"><ProgressRing value={filled / 5} size={52} stroke={5} /><div><b>{Math.round((filled / 5) * 100)}% complete</b><span>Complete profiles get more directory inquiries</span></div></div>
      </div>
      <div className="pb">
        <div className="pb-form">
          <section className="card">
            <div className="card-h"><h2 className="h-s">Positioning</h2><span className="muted sm">Lessons 01–02</span></div>
            <label className="fl"><span>Headline: the outcome, not your title</span><input value={v.headline} maxLength={LIMITS.headline} onChange={(e) => setField("headline", e.target.value)} /></label>
            <label className="fl"><span>Who you serve</span><input value={v.niche} maxLength={LIMITS.niche} onChange={(e) => setField("niche", e.target.value)} /></label>
            <label className="fl"><span>Your story</span><textarea rows={5} value={v.story} maxLength={LIMITS.story} onChange={(e) => setField("story", e.target.value)} /></label>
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
                    aria-label={`${p.name} price`} onChange={(e) => setPkg(p.id, { price: Number(e.target.value) })} />
                  <div className="pkr-v">{formatPrice(p, s.price)}</div>
                </div>
              );
            })}
            <p className="muted sm" style={{ marginTop: 12 }}>Prices stay inside your license range. Nothing is published or charged from here.</p>
          </section>
          {mode === "live" ? (
            <div className="pb-save">
              <button type="button" className="btn btn-p" onClick={save} disabled={pending || !dirty}>{pending ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
              {saved && <span className={"form-msg" + (saved.ok ? "" : " err")} role={saved.ok ? "status" : "alert"} style={{ marginTop: 0 }}>{saved.text}</span>}
            </div>
          ) : (
            <p className="muted sm">Demo mode: changes are saved in this browser only.</p>
          )}
        </div>

        <div className="pb-prev">
          <div className="pb-prev-k mono">Live preview · timaci.pro/professional/you (not published)</div>
          <div className="pv">
            <div className="pv-top"><Image src="/brand/mark.png" alt="" width={26} height={22} /><span>Timaci Licensed Professional</span></div>
            <div className="pv-photo">Coach photo</div>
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
