import { Card } from "./Card";
import { SectionTitle } from "./SectionTitle";

type InfoCardProps = {
  index: number;
  title: string;
  body: string;
};

export function InfoCard({ index, title, body }: InfoCardProps) {
  return (
    <Card className="info-card">
      <SectionTitle index={index}>{title}</SectionTitle>
      <p>{body}</p>
    </Card>
  );
}
