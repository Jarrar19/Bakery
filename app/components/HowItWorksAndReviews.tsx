"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const PILLARS = [
  {
    number: "01",
    title: "Select Today’s Bake",
    desc: "Every batch is shaped by hand each morning. When the tray sells out, it resets for tomorrow’s bake.",
  },
  {
    number: "02",
    title: "Reserve a Pickup Window",
    desc: "Choose any 30-minute window between 8:00 AM and 6:30 PM. Pricing and stock are verified server-side.",
  },
  {
    number: "03",
    title: "Collect with QR Pass",
    desc: "Track live kitchen status from oven to counter and skip the line with your scannable pickup pass.",
  },
];

const METRICS = [
  { value: "4:00 AM", label: "Daily Oven Fire" },
  { value: "72 hrs", label: "Cold Fermentation" },
  { value: "100%", label: "Organic Flour & Butter" },
  { value: "2 Stores", label: "Downtown & Westside" },
];

export default function HowItWorksAndReviews() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="border-t border-[#DFD3C3] bg-[#EDE4D6]/60">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-24">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A4A28] mb-3">
              The Ritual
            </p>
            <h2 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] tracking-tight">
              Pre-order <em className="italic text-[#9A4A28]">before</em> the trays clear.
            </h2>
          </div>
          <Link
            href="/locations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#231712] border-b border-[#231712] pb-1.5 hover:text-[#9A4A28] hover:border-[#9A4A28] transition-colors self-start md:self-auto"
          >
            Hours & Locations <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#DFD3C3] divide-y md:divide-y-0 md:divide-x divide-[#DFD3C3]">
          {PILLARS.map((item, idx) => (
            <motion.div
              key={item.number}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }
              }
              className="py-10 md:px-8 first:md:pl-0 last:md:pr-0 space-y-4"
            >
              <span className="font-heading italic text-base text-[#9A4A28] block">
                {item.number}
              </span>
              <h3 className="font-heading text-2xl font-medium text-[#231712]">{item.title}</h3>
              <p className="text-sm text-[#635147] leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Craft Promise Strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
          {METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <p className="font-heading italic text-3xl md:text-4xl font-medium text-[#231712]">
                {metric.value}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-[#635147] mt-1">
                {metric.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 50/50 Editorial Craft Story Split */}
      <div className="border-t border-[#DFD3C3] bg-[#FFFDF9] grid md:grid-cols-2 items-stretch">
        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[340px] md:max-h-[420px] overflow-hidden bg-[#EDE4D6]">
          <Image
            src="/images/croissant.jpg"
            alt="Golden laminated croissants resting on parchment inside SweetSpot Bakehouse"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="px-6 py-16 md:px-14 lg:px-20 flex flex-col justify-center space-y-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A4A28]">
            Lamination & Time
          </p>
          <h2 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] tracking-tight leading-[1.08]">
            Seventy-two hours for <em className="italic text-[#9A4A28]">one crisp fold.</em>
          </h2>
          <p className="text-sm md:text-base text-[#635147] leading-relaxed max-w-md">
            Every croissant and brioche rests cold for three days before touching a deck oven at 4:00 AM. That slow patience is why the crust shatters cleanly and the crumb stays tender until afternoon.
          </p>
          <div>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#231712] border-b border-[#231712] pb-1.5 hover:text-[#9A4A28] hover:border-[#9A4A28] transition-colors"
            >
              Read Our Story <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
