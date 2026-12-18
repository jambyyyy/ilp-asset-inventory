"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { cn } from "@/lib/utils";
const LINKS = [
  ["/", "New review"],
  ["/inventory", "Inventory"],
  ["/queue", "Review queue"],
];

export function NavLinks({ className }: { className?: string }) {
  const path = usePathname();
  const [count, setCount] = useState<number | null>(null);
  const n = useSelector((s: any) => s.inventory.items.length);
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API}/assets/?needs_review=true`)
      .then((r) => r.json())
      .then((j) => setCount(Array.isArray(j) ? j.length : 0))
      .catch(() => {}); // keep the last number if the server is busy
  }, [path, n]);
  return (
    <nav className={cn("flex flex-wrap gap-6", className)}>
      {LINKS.map(([href, label]) => {
        const active = path === href || path === `${href}/`;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 border-b-2 py-2 text-sm font-medium transition-colors",
              active
                ? "border-white text-white"
                : "border-transparent text-white/70 hover:border-white/50 hover:text-white",
            )}
          >
            {label}
            {href === "/queue" && (
              <span
                className={cn(
                  "min-w-[1.75rem] rounded-full bg-ilp px-2 py-0.5 text-center text-xs text-white",
                  !count && "invisible", // keeps its space so the menu never jumps
                )}
              >
                {count ?? 0}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-navy-bar text-white">
      <div className="flex flex-wrap items-center gap-4 px-6 py-3">
        <img
          src="/logo.png"
          alt="Iligan Light & Power logo"
          className="h-12 w-12 rounded-full"
        />
        <div>
          <p className="text-lg font-bold leading-tight">
            ILIGAN LIGHT &amp; POWER, INC.
          </p>
          <p className="text-sm font-medium">We Power the future NOW</p>
        </div>
        <NavLinks className="ml-auto" />
      </div>
    </header>
  );
}
