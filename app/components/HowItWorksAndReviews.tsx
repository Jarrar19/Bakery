import Link from "next/link";
import { ArrowRight } from "lucide-react";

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

export default function HowItWorksAndReviews() {
  return (
    <section className="border-t border-[#DFD3C3] bg-[#EDE4D6]/60">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A4A28] mb-3">
              The Ritual
            </p>
            <h2 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] tracking-tight">
              Pre-order before the trays clear.
            </h2>
          </div>
          <Link
            href="/locations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#231712] border-b border-[#231712] pb-1.5 hover:text-[#9A4A28] hover:border-[#9A4A28] transition-colors self-start md:self-auto"
          >
            Hours & Locations <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[#DFD3C3] divide-y md:divide-y-0 md:divide-x divide-[#DFD3C3]">
          {PILLARS.map((item) => (
            <div key={item.number} className="py-10 md:px-8 first:md:pl-0 last:md:pr-0 space-y-4">
              <span className="font-heading text-sm text-[#9A4A28] block">{item.number}</span>
              <h3 className="font-heading text-2xl font-medium text-[#231712]">{item.title}</h3>
              <p className="text-sm text-[#635147] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Craft Promise Strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
          <div>
            <p className="font-heading text-3xl md:text-4xl font-medium text-[#231712]">4:00 AM</p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#635147] mt-1">Daily Oven Fire</p>
          </div>
          <div>
            <p className="font-heading text-3xl md:text-4xl font-medium text-[#231712]">72 hrs</p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#635147] mt-1">Cold Fermentation</p>
          </div>
          <div>
            <p className="font-heading text-3xl md:text-4xl font-medium text-[#231712]">100%</p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#635147] mt-1">Organic Flour & Butter</p>
          </div>
          <div>
            <p className="font-heading text-3xl md:text-4xl font-medium text-[#231712]">2 Stores</p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#635147] mt-1">Downtown & Westside</p>
          </div>
        </div>
      </div>
    </section>
  );
}
