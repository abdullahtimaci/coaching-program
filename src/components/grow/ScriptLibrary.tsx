"use client";

import { useState } from "react";
import { SCRIPTS } from "@/lib/grow-data";
import { Eyebrow } from "../ui";
import { CopyButton } from "./CopyButton";

const CATS = ["All", ...new Set(SCRIPTS.map((s) => s.cat))];

/** Script cards by category; [Placeholders] highlighted; copy to clipboard. */
export function ScriptLibrary({ note }: { note: React.ReactNode }) {
  const [cat, setCat] = useState("All");
  const list = SCRIPTS.filter((s) => cat === "All" || s.cat === cat);
  return (
    <>
      <div className="row-h">
        <div><Eyebrow orange>Say it with structure</Eyebrow><h1 className="h-l">Script Library</h1></div>
        <div className="seg" role="tablist" aria-label="Script category">
          {CATS.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>
      {note}
      <div className="sc-grid">
        {list.map((s) => (
          <div key={s.t} className="sc">
            <div className="sc-top"><span className="mono">{s.cat}</span><CopyButton text={s.s} /></div>
            <div className="sc-t">{s.t}</div>
            <p className="sc-s">{s.s.split(/(\[[^\]]+\])/).map((part, j) => (/^\[/.test(part) ? <mark key={j}>{part}</mark> : part))}</p>
          </div>
        ))}
      </div>
    </>
  );
}
