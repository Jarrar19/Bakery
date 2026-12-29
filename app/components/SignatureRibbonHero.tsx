"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { SIGNATURE_SLIDES } from "../lib/signature-slides";

export type LiveProductLink = {
  id: number;
  name: string;
  price: number | string;
};

type Flake = {
  x: number;
  y: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  speed: number;
  ampX: number;
  ampY: number;
  color: string;
  alpha: number;
  stretch: number;
  gust?: {
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  };
};

const AUTO_INTERVAL_MS = 5200;

export default function SignatureRibbonHero({
  products = [],
}: {
  products?: LiveProductLink[];
}) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [transitionKey, setTransitionKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const dragStartRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const flakesRef = useRef<Flake[]>([]);
  const rafRef = useRef<number | null>(null);
  const lockTimerRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const activeSlide = SIGNATURE_SLIDES[activeIndex];
  const prevSlide = prevIndex !== null ? SIGNATURE_SLIDES[prevIndex] : null;

  const productHrefMap = useMemo(() => {
    const map = new Map<string, { href: string; price: string }>();
    for (const slide of SIGNATURE_SLIDES) {
      const match = products.find(
        (p) => p.name.toLowerCase() === slide.matchName.toLowerCase()
      );
      map.set(slide.id, {
        href: match ? `/product/${match.id}` : "#menu",
        price: match ? `$${Number(match.price).toFixed(2)}` : slide.priceFallback,
      });
    }
    return map;
  }, [products]);

  const spawnAmbientFlakes = useCallback((colors: string[], w: number, h: number) => {
    const ambient: Flake[] = Array.from({ length: 10 }, (_, idx) => {
      const sideLeft = idx % 2 === 0;
      const x = sideLeft
        ? (0.06 + ((idx * 0.13) % 0.24)) * w
        : (0.7 + ((idx * 0.11) % 0.24)) * w;
      const y = (0.14 + ((idx * 0.19) % 0.72)) * h;
      return {
        x,
        y,
        size: 7 + (idx % 4) * 3.5,
        rot: idx * 0.9,
        vRot: (idx % 2 === 0 ? 1 : -1) * (0.28 + (idx % 3) * 0.12),
        phase: idx * 1.17,
        speed: 0.45 + (idx % 3) * 0.18,
        ampX: 12 + (idx % 3) * 6,
        ampY: 10 + (idx % 4) * 4,
        color: colors[idx % colors.length],
        alpha: 0.52 + (idx % 3) * 0.14,
        stretch: 1.35 + (idx % 3) * 0.22,
      };
    });
    const existingGusts = flakesRef.current.filter((f) => f.gust);
    flakesRef.current = [...ambient, ...existingGusts];
  }, []);

  const triggerGust = useCallback((colors: string[], dir: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || 1200;
    const h = canvas.clientHeight || 720;

    const gusts: Flake[] = Array.from({ length: 16 }, (_, idx) => {
      const fromRight = dir > 0;
      return {
        x: fromRight ? w + 30 + idx * 18 : -30 - idx * 18,
        y: (0.08 + ((idx * 0.618) % 0.84)) * h,
        size: 8 + (idx % 5) * 3.2,
        rot: idx * 0.7,
        vRot: (idx % 2 === 0 ? 1 : -1) * (2.1 + (idx % 4) * 0.45),
        phase: idx * 0.8,
        speed: 1,
        ampX: 0,
        ampY: 0,
        color: colors[idx % colors.length],
        alpha: 0.78,
        stretch: 1.5 + (idx % 3) * 0.25,
        gust: {
          vx: (fromRight ? -1 : 1) * (w * (0.9 + (idx % 4) * 0.18)),
          vy: (idx % 2 === 0 ? -1 : 1) * (24 + (idx % 3) * 18),
          life: 0,
          maxLife: 1.05 + (idx % 4) * 0.2,
        },
      };
    });

    const ambient = flakesRef.current.filter((f) => !f.gust);
    flakesRef.current = [...ambient, ...gusts];
  }, []);

  const goToSlide = useCallback(
    (delta: number) => {
      if (isAnimatingRef.current) return;
      const next =
        (activeIndex + delta + SIGNATURE_SLIDES.length) % SIGNATURE_SLIDES.length;
      if (next === activeIndex) return;

      setDirection(delta >= 0 ? 1 : -1);
      setPrevIndex(activeIndex);
      setActiveIndex(next);
      setTransitionKey((k) => k + 1);

      if (!shouldReduceMotion) {
        isAnimatingRef.current = true;
        triggerGust(SIGNATURE_SLIDES[next].particleColors, delta >= 0 ? 1 : -1);
        if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = window.setTimeout(() => {
          isAnimatingRef.current = false;
        }, 720);
      }
    },
    [activeIndex, shouldReduceMotion, triggerGust]
  );

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  // Auto-advance when visible, not paused, not dragging, and reduced-motion is off
  useEffect(() => {
    if (shouldReduceMotion || isPaused || isDragging) return;
    const timer = window.setInterval(() => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom > 180) {
        goToSlide(1);
      }
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, isPaused, isDragging, goToSlide]);

  // Keyboard navigation while hero is in view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (window.scrollY > window.innerHeight * 0.55) return;
      if (e.key === "ArrowRight") goToSlide(1);
      if (e.key === "ArrowLeft") goToSlide(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToSlide]);

  // Lightweight 2D canvas particle layer (ambient crumbs / petals + gust on switch)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spawnAmbientFlakes(activeSlide.particleColors, rect.width, rect.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    if (shouldReduceMotion) {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (const f of flakesRef.current) {
        if (f.gust) continue;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha * 0.55;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size * 0.55, f.size * 0.55 * f.stretch, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return () => ro.disconnect();
    }

    let lastTime = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const alive: Flake[] = [];
      for (const f of flakesRef.current) {
        let px = f.x;
        let py = f.y;
        let alpha = f.alpha;

        if (f.gust) {
          f.gust.life += dt;
          if (f.gust.life >= f.gust.maxLife) continue;
          const progress = f.gust.life / f.gust.maxLife;
          const eased = 1 - Math.pow(1 - progress, 2);
          px = f.x + f.gust.vx * eased * 1.15;
          py = f.y + f.gust.vy * eased + Math.sin(progress * Math.PI * 2 + f.phase) * 26;
          f.rot += f.vRot * dt;
          alpha = f.alpha * Math.sin(progress * Math.PI);
        } else {
          px = f.x + Math.sin(t * f.speed + f.phase) * f.ampX;
          py = f.y + Math.cos(t * f.speed * 0.8 + f.phase) * f.ampY;
          f.rot += f.vRot * dt;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(f.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = f.color;
        ctx.beginPath();
        // Organic curved petal/flake silhouette
        const rx = f.size * 0.52;
        const ry = rx * f.stretch;
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.2, -ry * 0.4, rx * 1.1, ry * 0.7, 0, ry);
        ctx.bezierCurveTo(-rx * 1.1, ry * 0.7, -rx * 1.2, -ry * 0.4, 0, -ry);
        ctx.fill();
        ctx.restore();
        alive.push(f);
      }
      flakesRef.current = alive;
      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [activeSlide.particleColors, shouldReduceMotion, spawnAmbientFlakes]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    dragStartRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    setIsDragging(false);
    const start = dragStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    dragStartRef.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goToSlide(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerCancel = () => {
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const currentMeta = productHrefMap.get(activeSlide.id) || {
    href: "#menu",
    price: activeSlide.priceFallback,
  };
  const slideNumber = String(activeIndex + 1).padStart(2, "0");
  const wipeOrigin = direction > 0 ? "102% 48%" : "-2% 48%";

  return (
    <section
      ref={sectionRef}
      id="signatures"
      aria-roledescription="carousel"
      aria-label="Signature bakehouse creations"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      style={{ backgroundColor: prevSlide ? prevSlide.bg : activeSlide.bg }}
      className="relative isolate min-h-[calc(100svh-5rem)] md:h-[calc(100svh-5rem)] md:min-h-[620px] md:max-h-[880px] w-full overflow-hidden select-none touch-pan-y flex flex-col"
    >
      {/* Circular color-wipe background layer */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={`bg-${activeSlide.id}-${transitionKey}`}
          aria-hidden="true"
          initial={
            shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: `circle(0% at ${wipeOrigin})` }
          }
          animate={
            shouldReduceMotion
              ? { opacity: 1 }
              : { clipPath: `circle(150% at ${wipeOrigin})` }
          }
          exit={{ opacity: 0, transition: { duration: 0.45 } }}
          transition={{ duration: 0.92, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
          style={{ backgroundColor: activeSlide.bg }}
        >
          {/* Soft radial light rays on darker moody slides */}
          {activeSlide.rays && !shouldReduceMotion && (
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 72, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-[40%] opacity-20"
              style={{
                background:
                  "repeating-conic-gradient(from 0deg, rgba(255,243,230,0.45) 0deg 6deg, transparent 6deg 22.5deg)",
                maskImage:
                  "radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 10%, transparent 65%)",
                WebkitMaskImage:
                  "radial-gradient(circle at 50% 48%, rgba(0,0,0,0.9) 10%, transparent 65%)",
              }}
            />
          )}

          {/* Soft vignette */}
          <div
            className="absolute inset-0"
            style={{
              background: activeSlide.dark
                ? "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(255,243,230,0.06) 0%, rgba(20,10,12,0.4) 100%)"
                : "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(255,255,255,0.22) 0%, rgba(74,47,58,0.12) 100%)",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Subtle tactile paper grain */}
      <div
        aria-hidden="true"
        className="ribbon-stage-grain pointer-events-none absolute inset-0 z-[1]"
      />

      {/* Giant faint italic Newsreader watermark word behind the pastry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[9%] sm:top-[10%] md:top-[7%] z-[2] flex justify-center overflow-hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`word-${activeSlide.id}`}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, x: direction * 64 }
            }
            animate={{ opacity: activeSlide.dark ? 0.16 : 0.095, x: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -direction * 48 }
            }
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            style={{ color: activeSlide.ink }}
            className="font-heading italic font-light text-[clamp(4.8rem,18vw,15rem)] leading-none tracking-[-0.03em] whitespace-nowrap"
          >
            {activeSlide.word}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Back SVG silk ribbon sweep */}
      {!shouldReduceMotion && (
        <svg
          key={`rib-back-${transitionKey}`}
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[3] w-full h-full opacity-70 md:opacity-100"
        >
          <motion.path
            d={
              direction > 0
                ? "M 1520 340 C 1180 180, 960 660, 720 420 C 500 200, 260 540, -90 360"
                : "M -90 340 C 260 180, 480 660, 720 420 C 940 200, 1180 540, 1520 360"
            }
            fill="none"
            stroke={activeSlide.ribbonColor}
            strokeWidth="26"
            strokeLinecap="round"
            initial={{ pathLength: 0, pathOffset: 0, opacity: 0.9 }}
            animate={{
              pathLength: [0, 0.65, 0],
              pathOffset: [0, 0.25, 1],
              opacity: [0.85, 0.95, 0],
            }}
            transition={{ duration: 1.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: "drop-shadow(0 8px 20px rgba(35,23,18,0.18))" }}
          />
        </svg>
      )}

      {/* Front SVG silk ribbon curl across the lower rim (desktop layered stage) */}
      {!shouldReduceMotion && (
        <svg
          key={`rib-front-${transitionKey}`}
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="hidden md:block pointer-events-none absolute inset-0 z-[5] w-full h-full"
        >
          <motion.path
            d={
              direction > 0
                ? "M 420 520 C 560 660, 880 650, 1020 510"
                : "M 1020 520 C 880 660, 560 650, 420 510"
            }
            fill="none"
            stroke={activeSlide.ribbonColor}
            strokeWidth="18"
            strokeLinecap="round"
            initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
            animate={{
              pathLength: [0, 0.72, 0],
              pathOffset: [0, 0.22, 1],
              opacity: [0, 0.92, 0],
            }}
            transition={{
              duration: 1.35,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ filter: "drop-shadow(0 6px 14px rgba(35,23,18,0.22))" }}
          />
        </svg>
      )}

      {/* Ambient & gust floating petal/crumb canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] w-full h-full"
      />

      {/* Editorial UI Overlay: stacked on mobile (zero overlap), layered on desktop */}
      <div
        className="relative z-[7] flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pt-5 pb-5 md:py-10 flex flex-col justify-between gap-4 md:gap-0 transition-colors duration-500"
        style={{ color: activeSlide.ink }}
      >
        {/* Top-Right Composition Note (Desktop) */}
        <div className="hidden md:flex justify-end items-start">
          <div className="text-right max-w-[230px]">
            <p
              className="text-[11px] font-medium uppercase tracking-[0.22em]"
              style={{ color: activeSlide.mutedInk }}
            >
              Composition
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`made-${activeSlide.id}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="font-heading italic text-xl leading-snug mt-2"
              >
                {activeSlide.made}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Centered Editorial Pastry Frame (normal flow on mobile, centered floating on desktop) */}
        <div className="relative md:pointer-events-none md:absolute md:inset-0 md:z-[-1] flex items-center justify-center md:py-16">
          <div className="relative flex flex-col items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`card-${activeSlide.id}`}
                initial={
                  shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        x: direction * 72,
                        scale: 0.93,
                        filter: "blur(8px)",
                        rotate: direction * 2.5,
                      }
                }
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  filter: "blur(0px)",
                  rotate: shouldReduceMotion ? 0 : [-0.7, 0.7, -0.7],
                }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        x: -direction * 72,
                        scale: 0.94,
                        filter: "blur(6px)",
                        rotate: -direction * 2.5,
                        transition: { duration: 0.38, ease: [0.4, 0, 1, 1] },
                      }
                }
                transition={{
                  opacity: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                  x: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
                  filter: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                  rotate: shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 6.5, repeat: Infinity, ease: "easeInOut" },
                }}
                className="pointer-events-auto relative"
              >
                {/* Concentric museum frame: outer 28px - 8px padding = inner 20px */}
                <Link
                  href={currentMeta.href}
                  aria-label={`View ${activeSlide.matchName}, ${currentMeta.price}`}
                  className="group block rounded-[28px] p-2 transition-transform duration-500 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                  style={{
                    backgroundColor: activeSlide.dark
                      ? "rgba(255, 243, 230, 0.14)"
                      : "rgba(255, 253, 249, 0.72)",
                    border: activeSlide.dark
                      ? "1px solid rgba(255, 243, 230, 0.28)"
                      : "1px solid rgba(74, 47, 58, 0.14)",
                    boxShadow: activeSlide.dark
                      ? "0 26px 60px -18px rgba(15, 8, 10, 0.55)"
                      : "0 24px 55px -18px rgba(74, 47, 58, 0.26)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <div className="relative w-[min(68vw,255px)] sm:w-[290px] md:w-[360px] lg:w-[400px] aspect-[4/3] sm:aspect-square md:aspect-[4/5] rounded-[20px] overflow-hidden bg-[#EDE4D6]">
                    <Image
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      fill
                      priority={activeIndex === 0}
                      sizes="(max-width: 640px) 70vw, (max-width: 1024px) 340px, 400px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    {/* Subtle bottom tag inside photo frame */}
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E1310]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[#FFF3E6]">
                      <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.16em] truncate">
                        {activeSlide.matchName}
                      </span>
                      <span className="font-heading italic text-sm sm:text-base shrink-0">
                        {currentMeta.price}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </AnimatePresence>

            {/* Soft grounded floor shadow */}
            <div
              aria-hidden="true"
              className="mt-3 md:mt-5 h-3.5 md:h-5 w-[68%] rounded-full blur-xl opacity-40"
              style={{
                backgroundColor: activeSlide.dark ? "#16090B" : "#4A2F3A",
              }}
            />
          </div>
        </div>

        {/* Bottom Copy + Footer Controls */}
        <div className="md:mt-auto space-y-4 md:space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 md:gap-4">
            {/* Left 3-line Masked Editorial Headline */}
            <div className="max-w-lg">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`copy-${activeSlide.id}`}
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  <p
                    className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] mb-2 md:mb-4"
                    style={{ color: activeSlide.mutedInk }}
                  >
                    {slideNumber} &mdash; {activeSlide.label}
                  </p>

                  <h1
                    aria-live="polite"
                    className="font-heading font-normal text-[clamp(2.15rem,9vw,2.75rem)] md:text-[clamp(3.1rem,5.2vw,4.35rem)] leading-[1.02] tracking-[-0.015em]"
                  >
                    {activeSlide.head.map((ln, idx) => (
                      <span
                        key={ln}
                        className={`overflow-hidden pb-1 -mb-1 ${
                          idx < 2 ? "inline-block mr-[0.28em] md:block md:mr-0" : "block"
                        }`}
                      >
                        <motion.span
                          initial={
                            shouldReduceMotion ? false : { y: "110%" }
                          }
                          animate={{ y: "0%" }}
                          transition={{
                            duration: 0.65,
                            delay: idx * 0.08,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`block ${
                            idx === 2
                              ? "italic text-[1.18em] leading-[0.96] pb-1.5"
                              : ""
                          }`}
                        >
                          {ln}
                        </motion.span>
                      </span>
                    ))}
                  </h1>

                  <motion.p
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.22,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-sm sm:text-base md:text-lg mt-2 md:mt-4 leading-snug"
                    style={{ color: activeSlide.mutedInk }}
                  >
                    {activeSlide.line}
                  </motion.p>

                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-wrap items-center justify-between gap-3 mt-3 md:mt-5"
                  >
                    <Link
                      href={currentMeta.href}
                      className="inline-flex items-center gap-2.5 min-h-11 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                    >
                      <span>Order This Bake</span>
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>

                    {/* Mobile composition note */}
                    <p
                      className="md:hidden font-heading italic text-xs text-right"
                      style={{ color: activeSlide.mutedInk }}
                    >
                      {activeSlide.made}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Bar: 01 / 06, Arrows, Pause, Scroll to Gather */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-current/15">
            <p className="text-xs sm:text-sm tracking-[0.08em] tabular-nums whitespace-nowrap">
              <span className="font-heading font-semibold text-xl sm:text-2xl mr-1.5">
                {slideNumber}
              </span>
              <span style={{ color: activeSlide.mutedInk }}>
                / {String(SIGNATURE_SLIDES.length).padStart(2, "0")}
              </span>
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToSlide(-1)}
                aria-label="Previous pastry"
                className="w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-current/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current group"
              >
                <ArrowLeft
                  size={18}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:-translate-x-0.5"
                />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                aria-pressed={isPaused}
                className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-current/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                {isPaused ? (
                  <Play size={14} aria-hidden="true" />
                ) : (
                  <Pause size={14} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => goToSlide(1)}
                aria-label="Next pastry"
                className="w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-current/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current group"
              >
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
            </div>

            <a
              href="#gather"
              className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] min-h-11 inline-flex items-center whitespace-nowrap hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              <span className="hidden sm:inline">Scroll to </span>Gather
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
