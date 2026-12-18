import { clsx } from "clsx"; import { twMerge } from "tailwind-merge";
export const norm = (s: any) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const cn = (...i: any[]) => twMerge(clsx(i));
