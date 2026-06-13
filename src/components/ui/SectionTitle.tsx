import type { ReactNode } from "react";

type SectionTitleProps = {
  index?: number;
  children: ReactNode;
};

export function SectionTitle({ index, children }: SectionTitleProps) {
  return (
    <div className="section-title">
      {typeof index === "number" ? <span className="section-index">{index}</span> : null}
      <h2>{children}</h2>
    </div>
  );
}
