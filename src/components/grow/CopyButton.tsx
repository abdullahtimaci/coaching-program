"use client";

import { useState } from "react";
import { Icon } from "../Icon";

/** Copies text to the clipboard and shows "Copied" for 1.4s. */
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="lnk"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          /* clipboard blocked */
        }
      }}
    >
      <Icon name="copy" size={14} /> <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
