import Link from "next/link";
import { MapPin, Clock, Phone, Settings, Package } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 text-gray-600 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand */}
        <div className="space-y-3">
          <Link
            href="/"
            className="text-2xl font-heading font-black text-primary tracking-tighter inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            SweetSpot.
          </Link>
          <p className="text-sm text-gray-600 leading-relaxed max-w-xs">
            Handcrafted artisan pastries baked fresh every morning with organic ingredients. Pre-order online with a 50% deposit for fast pickup.
          </p>
        </div>

        {/* Hours & Locations */}
        <div className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-gray-900">
            Pickup Hours & Locations
          </h2>
          <div className="space-y-2 text-sm">
            <p className="flex items-start gap-2">
              <Clock size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-gray-800">Mon – Sun:</strong> 7:00 AM – 7:00 PM
                <span className="block text-xs text-gray-500">Pickups: 8:00 AM – 6:30 PM</span>
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin size={16} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>124 Pastry Boulevard, Downtown · 88 Artisan Alley, Westside</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone size={16} className="text-primary shrink-0" aria-hidden="true" />
              <span>(555) 342-8901</span>
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-gray-900">
            Explore
          </h2>
          <ul className="space-y-2 text-sm font-bold">
            <li>
              <Link href="/" className="hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
                Menu
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/locations" className="hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
                Locations & Pickup FAQ
              </Link>
            </li>
            <li>
              <Link href="/orders" className="inline-flex items-center gap-1.5 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
                <Package size={15} aria-hidden="true" /> My Orders
              </Link>
            </li>
            <li>
              <a href="/admin" className="inline-flex items-center gap-1.5 text-gray-700 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
                <Settings size={15} aria-hidden="true" /> Admin Portal
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-100 py-5 px-6 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} SweetSpot Artisan Bakery. All rights reserved.
      </div>
    </footer>
  );
}
