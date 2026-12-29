"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { SIGNATURE_SLIDES, SignatureSlide } from "../lib/signature-slides";
import type { LiveProductLink } from "./SignatureRibbonHero";

type GatherPlacement = {
  slideIndex: number;
  desktopClass: string;
  aspectClass: string;
  fromX: number;
  fromY: number;
  rotate: number;
  range: [number, number];
};

// Six curated positions framing the center paper stage — echoing bouquet-ribbon-slider's finale
const PLACEMENTS: GatherPlacement[] = [
  {
    slideIndex: 0, // Croissant (hero anchor center-right)
    desktopClass: "left-[45%] bottom-[7%] w-[21vw] max-w-[265px] z-[6]",
    aspectClass: "aspect-[4/5]",
    fromX: 0,
    fromY: 160,
    rotate: -1.5,
    range: [0.02, 0.34],
  },
  {
    slideIndex: 1, // Berry Donut
    desktopClass: "left-[19%] bottom-[8%] w-[16vw] max-w-[205px] z-[5]",
    aspectClass: "aspect-[4/5]",
    fromX: -190,
    fromY: 50,
    rotate: -4,
    range: [0.12, 0.44],
  },
  {
    slideIndex: 4, // Lemon Drizzle
    desktopClass: "left-[4%] bottom-[13%] w-[14.5vw] max-w-[185px] z-[4]",
    aspectClass: "aspect-[4/5]",
    fromX: -230,
    fromY: -30,
    rotate: 3,
    range: [0.22, 0.52],
  },
  {
    slideIndex: 3, // Choco Glaze
    desktopClass: "left-[32%] bottom-[26%] w-[14.5vw] max-w-[185px] z-[3]",
    aspectClass: "aspect-[4/5]",
    fromX: 0,
    fromY: -180,
    rotate: 2.5,
    range: [0.3, 0.6],
  },
  {
    slideIndex: 2, // Vanilla Bean Slice
    desktopClass: "right-[17%] bottom-[10%] w-[16vw] max-w-[205px] z-[5]",
    aspectClass: "aspect-[4/5]",
    fromX: 200,
    fromY: 40,
    rotate: 3.5,
    range: [0.38, 0.68],
  },
  {
    slideIndex: 5, // Red Velvet Cupcake
    desktopClass: "right-[3.5%] bottom-[14%] w-[14.5vw] max-w-[185px] z-[4]",
    aspectClass: "aspect-[4/5]",
    fromX: 240,
    fromY: -20,
    rotate: -3,
    range: [0.46, 0.76],
  },
];

function GatheredCard({
  placement,
  slide,
  href,
  progress,
}: {
  placement: GatherPlacement;
  slide: SignatureSlide;
  href: string;
  progress: MotionValue<number>;
}) {
  const x = useTransform(progress, placement.range, [placement.fromX, 0]);
  const y = useTransform(progress, placement.range, [placement.fromY, 0]);
  const opacity = useTransform(
    progress,
    [placement.range[0], placement.range[0] + 0.14],
    [0, 1]
  );
  const scale = useTransform(progress, placement.range, [0.88, 1]);
  const rotate = useTransform(progress, placement.range, [
    placement.rotate * 2.1,
    placement.rotate,
  ]);

  return (
    <motion.div
      style={{ x, y, opacity, scale, rotate }}
      className={`hidden md:block absolute ${placement.desktopClass}`}
    >
      <Link
        href={href}
        aria-label={`Inspect ${slide.matchName}`}
        className="group block rounded-[22px] p-1.5 bg-[#FFFDF9]/85 border border-[#4A2F3A]/12 shadow-[0_24px_48px_-18px_rgba(74,47,58,0.28)] transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
      >
        <div
          className={`relative w-full ${placement.aspectClass} rounded-[16px] overflow-hidden bg-[#EDE4D6]`}
        >
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            sizes="(max-width: 1024px) 18vw, 260px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </div>
        <p className="font-heading italic text-xs text-[#4A2F3A] text-center py-1.5 truncate px-2">
          {slide.matchName}
        </p>
      </Link>
    </motion.div>
  );
}

export default function SignaturesGather({
  products = [],
}: {
  products?: LiveProductLink[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Two-phase editorial headline crossfade matching bouquet-ribbon-slider
  const head1Opacity = useTransform(
    scrollYProgress,
    [0.08, 0.24, 0.56, 0.68],
    [0, 1, 1, 0]
  );
  const head1Y = useTransform(
    scrollYProgress,
    [0.08, 0.24, 0.56, 0.68],
    [28, 0, 0, -20]
  );
  const head2Opacity = useTransform(scrollYProgress, [0.64, 0.8], [0, 1]);
  const head2Y = useTransform(scrollYProgress, [0.64, 0.8], [26, 0]);

  const productHrefs = useMemo(() => {
    return SIGNATURE_SLIDES.map((slide) => {
      const match = products.find(
        (p) => p.name.toLowerCase() === slide.matchName.toLowerCase()
      );
      return match ? `/product/${match.id}` : "#menu";
    });
  }, [products]);

  // Accessible calm layout when reduced-motion is preferred
  if (shouldReduceMotion) {
    return (
      <section
        id="gather"
        aria-label="All six signature bakes"
        className="bg-[#F3E6CF] text-[#4A2F3A] py-20 md:py-24 border-t border-[#DFD3C3]"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-12">
            <h2 className="font-heading text-4xl md:text-6xl font-normal leading-[0.94] tracking-[-0.025em]">
              CRAFTED SLOW.
              <em className="block italic text-[#B04A60]">Always yours.</em>
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SIGNATURE_SLIDES.map((slide, idx) => (
              <Link
                key={slide.id}
                href={productHrefs[idx]}
                className="group block rounded-[20px] p-1.5 bg-[#FFFDF9]/85 border border-[#4A2F3A]/12"
              >
                <div className="relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EDE4D6]">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 768px) 46vw, 18vw"
                    className="object-cover"
                  />
                </div>
                <p className="font-heading italic text-xs text-center py-2 text-[#4A2F3A]">
                  {slide.matchName}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-10">
            <a
              href="#menu"
              className="inline-flex items-center gap-2 min-h-11 px-7 bg-[#4A2F3A] text-[#FFF3E6] text-xs font-semibold uppercase tracking-[0.2em]"
            >
              Explore Full Menu <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="gather"
      ref={containerRef}
      aria-label="All six signature bakes gathering"
      className="relative bg-[#F3E6CF] text-[#4A2F3A] md:h-[220svh]"
    >
      {/* Desktop: Scroll-pinned gallery stage */}
      <div className="hidden md:block sticky top-20 h-[calc(100svh-5rem)] overflow-hidden">
        {/* Soft warm vignette & paper grain */}
        <div
          aria-hidden="true"
          className="absolute inset-0 ribbon-stage-grain pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 75% 58% at 50% 42%, rgba(255,253,249,0.5) 0%, rgba(226,204,172,0.32) 100%)",
          }}
        />
        {/* Soft warm floor wash */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[78vw] h-[18vh] rounded-full blur-3xl bg-[#8F654A]/18 pointer-events-none"
        />

        {/* Phase 1 & Phase 2 Editorial Headlines */}
        <div className="relative z-[10] max-w-[1440px] mx-auto px-12 pt-10 lg:pt-14 pointer-events-none">
          <div className="relative min-h-[150px]">
            <motion.h2
              style={{ opacity: head1Opacity, y: head1Y }}
              className="absolute top-0 left-0 font-heading font-normal text-[clamp(3.2rem,6vw,5.6rem)] leading-[0.92] tracking-[-0.025em] whitespace-nowrap"
            >
              SIX BAKES.
              <em className="block italic text-[#B04A60]">Baked daily.</em>
            </motion.h2>

            <motion.div
              style={{ opacity: head2Opacity, y: head2Y }}
              className="absolute top-0 left-0 pointer-events-auto"
            >
              <h2 className="font-heading font-normal text-[clamp(3.2rem,6vw,5.6rem)] leading-[0.92] tracking-[-0.025em] whitespace-nowrap">
                CRAFTED SLOW.
                <em className="block italic text-[#B04A60]">Always yours.</em>
              </h2>
              <a
                href="#menu"
                className="mt-5 inline-flex items-center gap-2.5 min-h-11 px-7 bg-[#4A2F3A] text-[#FFF3E6] hover:bg-[#9A4A28] text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A2F3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3E6CF]"
              >
                Explore Full Menu <ArrowDown size={14} aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </div>

        {/* All Six Gathered Signature Bakes */}
        {PLACEMENTS.map((placement) => (
          <GatheredCard
            key={placement.slideIndex}
            placement={placement}
            slide={SIGNATURE_SLIDES[placement.slideIndex]}
            href={productHrefs[placement.slideIndex]}
            progress={scrollYProgress}
          />
        ))}
      </div>

      {/* Mobile: Clean responsive grid so phones never struggle with sticky height */}
      <div className="md:hidden px-5 py-16 space-y-8">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9A4A28] mb-2">
            The Signature Six
          </p>
          <h2 className="font-heading font-normal text-4xl leading-[0.96] tracking-[-0.02em]">
            SIX BAKES.
            <em className="block italic text-[#B04A60]">Baked daily.</em>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {SIGNATURE_SLIDES.map((slide, idx) => (
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.45,
                delay: (idx % 2) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Link
                href={productHrefs[idx]}
                className="block rounded-[18px] p-1.5 bg-[#FFFDF9]/90 border border-[#4A2F3A]/12 shadow-[0_12px_28px_-14px_rgba(74,47,58,0.22)]"
              >
                <div className="relative aspect-[4/5] rounded-[12px] overflow-hidden bg-[#EDE4D6]">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="45vw"
                    className="object-cover"
                  />
                </div>
                <p className="font-heading italic text-xs text-[#4A2F3A] text-center py-1.5 truncate px-1">
                  {slide.matchName}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>

        <a
          href="#menu"
          className="inline-flex items-center justify-center gap-2 min-h-12 w-full bg-[#4A2F3A] text-[#FFF3E6] text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Explore Full Menu <ArrowDown size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
