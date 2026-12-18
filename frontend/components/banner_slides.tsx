"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Pictures sit behind the banner text, see-through, and slide in one after another
const SLIDES = [
  "/banner/hq.jpg",
  "/banner/palao.jpg",
  "/banner/gaisano.jpg",
  "/banner/robinsons.jpg",
];
const EVERY_MS = 6000;

export default function BannerSlides() {
  const [index, setIndex] = useState(0);
  const n = SLIDES.length;

  useEffect(() => {
    // no movement for people who turned animations off in their system
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % n), EVERY_MS);
    return () => clearInterval(t);
  }, [n]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {SLIDES.map((src, i) => {
        const pos = (i - index + n) % n; // 0 = showing, n-1 = leaving, others wait on the right
        const moving = pos === 0 || pos === n - 1;
        return (
          <img
            key={src}
            src={src}
            alt=""
            className={cn(
              "absolute inset-0 h-full w-full object-cover opacity-30",
              moving && "transition-transform duration-1000 ease-in-out",
            )}
            style={{ transform: `translateX(${pos === 0 ? 0 : pos === n - 1 ? -100 : 100}%)` }}
          />
        );
      })}
      {/* keeps the text easy to read: solid on the left, fading out to the right */}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-deep/60 to-transparent" />
    </div>
  );
}
