import * as React from "react";
import { cn } from "@/lib/utils";
export const Table = ({ className, ...p }) => (
  <div className="relative w-full overflow-auto">
    <table className={cn("w-full caption-bottom text-sm", className)} {...p} />
  </div>
);
export const TableHeader = (p) => <thead className="[&_tr]:border-b" {...p} />;
export const TableBody = (p) => (
  <tbody className="[&_tr:last-child]:border-0" {...p} />
);
export const TableRow = ({ className, ...p }) => (
  <tr
    className={cn("border-b transition-colors hover:bg-slate-50", className)}
    {...p}
  />
);
export const TableHead = ({ className, ...p }) => (
  <th
    className={cn(
      "h-10 px-3 text-left align-middle font-medium text-slate-500",
      className,
    )}
    {...p}
  />
);
export const TableCell = ({ className, ...p }) => (
  <td className={cn("px-3 py-2 align-middle", className)} {...p} />
);
