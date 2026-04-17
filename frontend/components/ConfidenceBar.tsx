"use client";

const CLASS_COLORS: Record<string, string> = {
  acne: "bg-red-500",
  dry: "bg-yellow-500",
  normal: "bg-green-500",
};

interface ConfidenceBarProps {
  probabilities: Record<string, number>;
}

export default function ConfidenceBar({ probabilities }: ConfidenceBarProps) {
  return (
    <div className="space-y-3" data-testid="confidence-bar">
      {Object.entries(probabilities).map(([cls, prob]) => (
        <div key={cls} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium capitalize">{cls}</span>
            <span className="text-muted-foreground">
              {(prob * 100).toFixed(1)}%
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${CLASS_COLORS[cls] || "bg-primary"}`}
              style={{ width: `${Math.max(prob * 100, 1)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
