"use client";

import type { RoutineStep } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RoutineCardProps {
  step: RoutineStep;
}

export default function RoutineCard({ step }: RoutineCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-3 text-base">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
            {step.step}
          </span>
          {step.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Desktop table */}
        <table className="w-full text-sm hidden md:table">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2 font-medium text-muted-foreground w-20">Option</th>
              <th className="text-left py-2 font-medium text-muted-foreground">Product</th>
              <th className="text-right py-2 font-medium text-muted-foreground w-24">Price</th>
            </tr>
          </thead>
          <tbody>
            {step.options.map((opt, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-2 text-muted-foreground">{i + 1}</td>
                <td className="py-2">{opt.name}</td>
                <td className="py-2 text-right font-medium">{opt.price}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile stacked */}
        <div className="space-y-3 md:hidden">
          {step.options.map((opt, i) => (
            <div key={i} className="flex justify-between items-start gap-2 py-2 border-b last:border-0">
              <div className="min-w-0">
                <span className="text-xs text-muted-foreground">Option {i + 1}</span>
                <p className="text-sm break-words">{opt.name}</p>
              </div>
              <span className="text-sm font-medium shrink-0">{opt.price}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
