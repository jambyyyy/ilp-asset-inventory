import * as React from "react"; import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority"; import { cn } from "@/lib/utils";
const v = cva("inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
  { variants: { variant: { default: "bg-ilp text-white hover:bg-ilp-dark hover:shadow-md", outline: "border border-navy/30 bg-white text-navy hover:border-ilp hover:bg-blue-50",
    pill: "rounded-full border border-white/40 text-white hover:bg-white/10" }, size: { default: "h-11 px-5", sm: "h-9 px-3" } },
    defaultVariants: { variant: "default", size: "default" } });
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof v> { asChild?: boolean }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...p }, ref) => {
  const C: any = asChild ? Slot : "button"; return <C ref={ref} className={cn(v({ variant, size }), className)} {...p} />; });
Button.displayName = "Button";
