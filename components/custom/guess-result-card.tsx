import { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

interface GuessResultCardProps {
  label: string;
  value: ReactNode;
  subtext?: string;
  correct: boolean;
}

export function GuessResultCard({
  label,
  value,
  subtext,
  correct,
}: GuessResultCardProps) {
  return (
    <Card
      className="h-full w-30 shrink-0 flex flex-col justify-start"
      style={{
        backgroundColor: correct ? "#068e4a" : "#f84c4c",
        borderColor: correct ? "#068e4a" : "#f84c4c",
        color: "white",
      }}>
      <CardContent className="flex h-full flex-col items-center justify-around text-center gap-1.5">
        <strong className="text-xs uppercase">{label}</strong>
        <div className="text-sm leading-relaxed">{value}</div>
        {subtext && (
          <strong className="text-xs mt-1 uppercase">{subtext}</strong>
        )}
      </CardContent>
    </Card>
  );
}
