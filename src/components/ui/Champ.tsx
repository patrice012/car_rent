import type { ReactNode } from "react";

export function Champ({ label, aide, children, large }: { label: string; aide?: string; children: ReactNode; large?: boolean }) {
  return (
    <label className={`fchamp ${large ? "fchamp--large" : ""}`}>
      <span className="fchamp__label">{label}</span>
      {children}
      {aide && <span className="fchamp__aide">{aide}</span>}
    </label>
  );
}
