/**
 * Marks sample (not real) data wherever it appears. Uses existing tokens only.
 * `tone="dark"` is for black backgrounds (the sidebar).
 */
export function SampleLabel({ text = "Sample", tone = "light", title = "Sample data, not real records" }: {
  text?: string;
  tone?: "light" | "dark";
  title?: string;
}) {
  return (
    <span className={"sample-l" + (tone === "dark" ? " sample-l-dark" : "")} title={title}>
      {text}
    </span>
  );
}
