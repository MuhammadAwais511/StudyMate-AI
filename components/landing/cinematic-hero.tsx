"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Button } from "@/components/ui";
import { LandingStartButton } from "./landing-start-button";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HeroUniverseLoader = dynamic(() => import("./hero-universe-loader"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="size-28 animate-pulse rounded-full border border-primary/20 bg-primary/5 blur-xl" />
    </div>
  ),
});

export function CinematicHero() {
  const journeyRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const introRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [canRender, setCanRender] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const webgl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = window.requestAnimationFrame(() => {
      setCanRender(Boolean(webgl));
      setIsReducedMotion(motionQuery.matches);
    });
    const updateMotion = () => setIsReducedMotion(motionQuery.matches);
    motionQuery.addEventListener("change", updateMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      motionQuery.removeEventListener("change", updateMotion);
    };
  }, []);

  useEffect(() => {
    if (isReducedMotion || !journeyRef.current || !stickyRef.current) return;

    const journey = journeyRef.current;
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const context = gsap.context(() => {
      gsap.set(chapterRefs.current, { autoAlpha: 0, y: 28 });
      gsap.set(introRef.current, { autoAlpha: 1, y: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: journey,
          start: "top top",
          end: "bottom bottom",
          pin: stickyRef.current,
          pinSpacing: true,
          scrub: isMobile ? 1.65 : 1.45,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      // Each chapter gets a longer, calmer reveal and a readable pause.
      timeline
        .to(introRef.current, { autoAlpha: 0, y: -14, duration: 0.12 }, 0.06)
        .to(chapterRefs.current[0], { autoAlpha: 1, y: 0, duration: 0.11 }, 0.15)
        .to(chapterRefs.current[0], { autoAlpha: 0, y: -14, duration: 0.08 }, 0.32)
        .to(chapterRefs.current[1], { autoAlpha: 1, y: 0, duration: 0.11 }, 0.37)
        .to(chapterRefs.current[1], { autoAlpha: 0, y: -14, duration: 0.08 }, 0.54)
        .to(chapterRefs.current[2], { autoAlpha: 1, y: 0, duration: 0.11 }, 0.59)
        .to(chapterRefs.current[2], { autoAlpha: 0, y: -14, duration: 0.08 }, 0.76)
        .to(chapterRefs.current[3], { autoAlpha: 1, y: 0, duration: 0.13 }, 0.81)
        .to(
          "#cinematic-universe",
          {
            scale: isMobile ? 1.035 : 1.09,
            xPercent: isMobile ? 0 : -2,
            duration: 0.62,
            ease: "none",
          },
          0.12,
        );
    }, journey);

    return () => context.revert();
  }, [isReducedMotion]);

  return (
    <section
      ref={journeyRef}
      aria-labelledby="hero-heading"
      className="relative h-[640svh] bg-background sm:h-[560vh] lg:h-[600vh]"
      id="home"
    >
      <div
        ref={stickyRef}
        className="relative h-[100svh] overflow-hidden border-b border-border/40 bg-[#080b16]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,rgba(59,130,246,0.16),transparent_38%),radial-gradient(ellipse_at_48%_78%,rgba(139,92,246,0.12),transparent_42%),linear-gradient(135deg,#090d1b_0%,#080b16_58%,#0b1020_100%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.09)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]" />

        <div className="relative mx-auto h-full max-w-[90rem] px-page">
          <div
            id="cinematic-universe"
            className="absolute inset-x-0 bottom-[16%] top-[27%] w-full origin-center sm:bottom-0 sm:top-[44%] md:top-[42%] lg:inset-y-0 lg:left-auto lg:right-0 lg:top-0 lg:w-[58%]"
          >
            {canRender ? (
              <HeroUniverseLoader
                progressRef={progressRef}
                reducedMotion={isReducedMotion}
              />
            ) : (
              <FallbackUniverse />
            )}
          </div>

          <div
            ref={introRef}
            className="absolute left-4 right-4 top-[5.5%] z-20 w-auto max-w-[610px] sm:left-6 sm:right-6 sm:top-[7%] lg:left-page lg:right-auto lg:top-1/2 lg:-translate-y-1/2"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[11px] font-medium text-violet-100 backdrop-blur-md sm:mb-4 sm:text-xs">
              <Sparkles aria-hidden="true" className="size-3.5" />
              The StudyMate AI universe
            </div>
            <h1
              className="max-w-[12ch] text-balance text-[clamp(2rem,8.8vw,3.25rem)] font-semibold leading-[1.01] tracking-[-0.055em] text-white drop-shadow-[0_3px_24px_rgba(0,0,0,0.28)] md:text-5xl lg:text-[4.85rem]"
              id="hero-heading"
            >
              Learn Smarter.{" "}
              <span className="bg-gradient-to-r from-violet-300 via-blue-300 to-cyan-200 bg-clip-text text-transparent">
                Achieve More.
              </span>
            </h1>
            <p className="mt-3 max-w-[530px] text-[13px] leading-[1.55] text-slate-200/95 drop-shadow-[0_2px_16px_rgba(0,0,0,0.3)] sm:mt-4 sm:text-sm sm:leading-6 lg:mt-5 lg:text-[1.05rem] lg:leading-[1.8]">
              Your intelligent learning companion. Explore study materials,
              generate quizzes, organize your learning and get AI-powered study
              assistance — all in one place.
            </p>
            <div className="mt-4 flex max-w-[440px] flex-col gap-2 min-[380px]:flex-row sm:mt-6 sm:gap-3">
              <LandingStartButton className="w-full min-w-0 flex-1 justify-center px-3 text-sm min-[380px]:w-auto lg:text-base">
                Get Started
                <ArrowRight aria-hidden="true" className="size-4" />
              </LandingStartButton>
              <Button
                className="w-full min-w-0 flex-1 justify-center px-3 text-sm min-[380px]:w-auto lg:text-base"
                href="#features"
                size="lg"
                variant="outline"
              >
                Explore Features
                <ArrowDown aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>

          <div
            ref={chaptersRef}
            className="pointer-events-none absolute bottom-[6%] left-3 right-3 z-20 min-h-[132px] max-w-[540px] rounded-[22px] border border-white/[0.13] bg-[#0b1020]/80 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.38)] backdrop-blur-xl sm:bottom-[8%] sm:left-page sm:right-auto sm:min-h-[140px] sm:p-5 lg:bottom-auto lg:left-page lg:top-1/2 lg:min-h-0 lg:-translate-y-1/2 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none"
            aria-live="off"
          >
            {[
              ["01", "Knowledge", "Knowledge Begins With Curiosity."],
              ["02", "Study Materials", "Everything You Need to Study."],
              ["03", "AI Learning", "AI That Helps You Learn Better."],
              ["04", "StudyMate AI", "Your Entire Learning World. One Platform."],
            ].map(([index, eyebrow, title], position) => (
              <div
                key={index}
                ref={(element) => {
                  chapterRefs.current[position] = element;
                }}
                className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 lg:inset-x-0 lg:bottom-0"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.23em] text-cyan-200 sm:text-[10px] sm:tracking-[0.24em]">
                  {index} · {eyebrow}
                </p>
                <h2 className="mt-2 max-w-[20ch] text-balance text-[clamp(1.25rem,5.6vw,1.55rem)] font-semibold leading-[1.1] tracking-[-0.04em] text-white sm:mt-3 sm:max-w-[22ch] sm:text-4xl lg:max-w-[15ch] lg:text-[3.55rem] lg:leading-[1.04]">
                  {title}
                </h2>
              </div>
            ))}
          </div>

          <div className="absolute bottom-5 left-1/2 z-30 hidden -translate-x-1/2 text-center sm:block">
            <div className="mx-auto h-9 w-px overflow-hidden bg-white/10">
              <div className="h-4 w-px animate-[scroll-line_1.8s_ease-in-out_infinite] bg-cyan-200" />
            </div>
            <p className="mt-2 hidden text-[9px] font-semibold uppercase tracking-[0.24em] text-slate-500 sm:block">
              Scroll to explore
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FallbackUniverse() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative size-[270px] sm:size-[380px]">
        <div className="absolute inset-10 rounded-full bg-gradient-to-br from-primary/25 to-accent/15 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-44 w-64 -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] rounded-[1.5rem] border border-white/10 bg-gradient-to-br from-card/90 to-background-secondary/80 shadow-floating backdrop-blur-xl">
          <div className="absolute left-1/2 top-3 h-[calc(100%-1.5rem)] w-px bg-primary/30" />
          <div className="absolute bottom-8 left-8 h-2 w-20 rounded-full bg-primary/25" />
          <div className="absolute bottom-8 right-8 h-2 w-20 rounded-full bg-accent/25" />
        </div>
      </div>
    </div>
  );
}
