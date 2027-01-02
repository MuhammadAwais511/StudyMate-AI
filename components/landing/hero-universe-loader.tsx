"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

const HeroUniverse = dynamic(() => import("./hero-universe"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="size-24 animate-pulse rounded-full border border-primary/20 bg-primary/5 blur-sm" />
    </div>
  ),
});

export default function HeroUniverseLoader({
  progressRef,
  reducedMotion,
}: {
  progressRef: RefObject<number>;
  reducedMotion: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "160px", threshold: 0.05 },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      role="img"
      aria-label="A cinematic 3D StudyMate AI learning universe"
    >
      <HeroUniverse
        isVisible={isVisible}
        progressRef={progressRef}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
