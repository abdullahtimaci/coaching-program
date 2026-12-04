// Turns a lesson section's raw lines into structured blocks, as in the prototype:
// "1. ..." -> numbered list (following lines become sub-lines), "- ..." -> bullets,
// quoted lines -> gradient-bar blockquotes, lines ending in ":" -> labels.
// Flagged lines (coach-facing lead-ins hidden from the Client handout) render as HandoutFlag.
import type { FlaggedLine, HandoutLine } from "@/lib/handout";
import { HandoutFlag } from "./HandoutFlag";

type Block =
  | { t: "ol"; items: { text: string; sub: string[] }[] }
  | { t: "ul"; items: string[] }
  | { t: "q" | "lab" | "p"; text: string }
  | { t: "flag"; id: string; text: string; reason: FlaggedLine["reason"] };

const isQuote = (s: string) => /^[“"]/.test(s);

function parse(lines: HandoutLine[]): Block[] {
  const out: Block[] = [];
  let list: Extract<Block, { t: "ol" | "ul" }> | null = null;
  const flush = () => {
    if (list) out.push(list);
    list = null;
  };

  for (const raw of lines) {
    if (typeof raw !== "string") {
      flush();
      out.push({ t: "flag", id: raw.id, text: raw.text, reason: raw.reason });
      continue;
    }
    const num = raw.match(/^(\d+)\.\s+(.*)$/);
    const bul = raw.match(/^[-•]\s+(.*)$/);
    if (num) {
      if (!list || list.t !== "ol") { flush(); list = { t: "ol", items: [] }; }
      list.items.push({ text: num[2], sub: [] });
      continue;
    }
    if (bul) {
      if (list && list.t === "ol") { list.items[list.items.length - 1].sub.push(bul[1]); continue; }
      if (!list || list.t !== "ul") { flush(); list = { t: "ul", items: [] }; }
      list.items.push(bul[1]);
      continue;
    }
    if (list && list.t === "ol" && list.items.length && !/^[A-Z][a-z]+ (language|prompts|decision|rules):?$/.test(raw)) {
      list.items[list.items.length - 1].sub.push(raw);
      continue;
    }
    flush();
    out.push({ t: isQuote(raw) ? "q" : /:$/.test(raw) ? "lab" : "p", text: raw });
  }
  flush();
  return out;
}

export function LessonBlocks({ lines }: { lines: HandoutLine[] }) {
  return (
    <>
      {parse(lines).map((b, i) => {
        switch (b.t) {
          case "ol":
            return (
              <ol key={i} className="ls-ol">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <span className="ls-num">{j + 1}</span>
                    <div>
                      <div className="ls-li">{it.text}</div>
                      {it.sub.map((s, k) =>
                        isQuote(s) ? (
                          <blockquote key={k} className="ls-q sm">{s}</blockquote>
                        ) : (
                          <div key={k} className="ls-sub">{s}</div>
                        ),
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            );
          case "ul":
            return <ul key={i} className="ls-ul">{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>;
          case "q":
            return <blockquote key={i} className="ls-q">{b.text}</blockquote>;
          case "flag":
            return <HandoutFlag key={i} id={b.id} text={b.text} reason={b.reason} />;
          case "lab":
            return <div key={i} className="ls-lab">{b.text}</div>;
          default:
            return <p key={i} className="ls-p">{b.text}</p>;
        }
      })}
    </>
  );
}
