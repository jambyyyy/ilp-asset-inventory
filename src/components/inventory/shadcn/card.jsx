import * as React from "react";
import { cn } from "@/lib/utils";
const make = (base) => {
  const C = React.forwardRef(({ className, ...props }, ref) => (
    <div ref={ref} className={cn(base, className)} {...props} />
  ));
  C.displayName = "Card";
  return C;
};
export const Card = make(
  "rounded-xl border border-slate-200 bg-white shadow-sm",
);
export const CardHeader = make("flex flex-col space-y-1.5 p-6 pb-3");
export const CardTitle = make("text-sm font-semibold text-slate-600");
export const CardContent = make("p-6 pt-0");
