import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#231712] text-[#EDE4D6] mt-auto">
      <div className="max-w-7xl mx-auto px-5 md:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Brand Statement */}
        <div className="md:col-span-5 space-y-5">
          <div>
            <span className="font-heading text-3xl font-semibold tracking-tight text-[#FFFDF9] block">
              SweetSpot
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#C89B54] block mt-1">
              Artisan Bakehouse
            </span>
          </div>
          <p className="text-sm text-[#CFC2B2] leading-relaxed max-w-sm">
            Small-batch viennoiserie, brioche, and layered cakes shaped by hand and baked before dawn with heritage stone-milled flour and cultured butter.
          </p>
        </div>

        {/* Bakehouses */}
        <div className="md:col-span-4 space-y-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C89B54]">
            Bakehouses & Hours
          </h2>
          <div className="space-y-4 text-sm text-[#EDE4D6]">
            <div>
              <p className="font-semibold text-[#FFFDF9]">Downtown Flagship</p>
              <p className="text-[#CFC2B2] text-xs mt-0.5">124 Pastry Boulevard · Mon–Sun, 7:00 AM – 7:00 PM</p>
            </div>
            <div>
              <p className="font-semibold text-[#FFFDF9]">Westside Bakehouse</p>
              <p className="text-[#CFC2B2] text-xs mt-0.5">88 Artisan Alley · Tue–Sun, 8:00 AM – 6:00 PM</p>
            </div>
            <p className="text-xs text-[#CFC2B2]">
              Pre-order pickup window: 8:00 AM – 6:30 PM · (555) 342-8901
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="md:col-span-3 space-y-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C89B54]">
            Explore
          </h2>
          <ul className="space-y-2.5 text-sm text-[#EDE4D6]">
            <li>
              <Link href="/" className="hover:text-[#FFFDF9] transition-colors">
                Daily Menu
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#FFFDF9] transition-colors">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/locations" className="hover:text-[#FFFDF9] transition-colors">
                Locations & Pickup Guide
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-[#FFFDF9] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <a href="/admin" className="text-[#CFC2B2] hover:text-[#FFFDF9] transition-colors">
                Staff Portal
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#3A2A22]">
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#A89686]">
          <p>© {new Date().getFullYear()} SweetSpot Bakehouse. All rights reserved.</p>
          <p className="uppercase tracking-[0.2em] text-[10px]">Baked Fresh Before Dawn</p>
        </div>
      </div>
    </footer>
  );
}
