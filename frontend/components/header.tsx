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

export default function Header() {
  const path = usePathname();
  const [count, setCount] = useState(0);
  const n = useSelector((s: any) => s.inventory.items.length);
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API}/assets/?needs_review=true`)
      .then((r) => r.json())
      .then((j) => setCount(Array.isArray(j) ? j.length : 0))
      .catch(() => {});
  }, [path, n]);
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
        <nav className="ml-auto flex flex-wrap gap-2">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium",
                path === href
                  ? "border-white bg-white text-navy"
                  : "border-white/40 hover:bg-white/10",
              )}
            >
              {label}
              {href === "/queue" && count > 0 && (
                <span className="ml-2 rounded-full bg-ilp px-2 py-0.5 text-xs text-white">
                  {count}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
