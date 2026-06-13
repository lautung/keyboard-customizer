import type { ReactNode } from "react";
import { Card } from "./Card";
import { SectionTitle } from "./SectionTitle";

type OptionGroupProps = {
  index: number;
  title: string;
  children: ReactNode;
};

export function OptionGroup({ index, title, children }: OptionGroupProps) {
  return (
    <Card className="option-group">
      <SectionTitle index={index}>{title}</SectionTitle>
      {children}
    </Card>
  );
}
