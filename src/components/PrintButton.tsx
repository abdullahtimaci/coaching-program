"use client";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-g" onClick={() => window.print()}>
      Print handout
    </button>
  );
}
