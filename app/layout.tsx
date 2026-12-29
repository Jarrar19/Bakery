import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";
import Footer from "./components/Footer";
import FloatingMobileCart from "./components/FloatingMobileCart";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
});
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-newsreader",
});

export const metadata: Metadata = {
  title: "SweetSpot Bakehouse | Small-Batch Artisan Bakery",
  description:
    "Small-batch viennoiserie, cakes, and brioche baked before dawn with heritage flour and cultured butter. Reserve online for timed store pickup.",
  keywords: [
    "artisan bakery",
    "bakehouse",
    "almond croissant",
    "brioche donuts",
    "custom cakes",
    "bakery pickup",
  ],
  openGraph: {
    title: "SweetSpot Bakehouse | Small-Batch Artisan Bakery",
    description:
      "Small-batch pastries baked before dawn. Pre-order online with a 50% deposit for timed pickup.",
    siteName: "SweetSpot Bakehouse",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${instrumentSans.variable} ${newsreader.variable} antialiased font-body bg-[#F6F1E8] text-[#231712] min-h-screen flex flex-col overflow-x-clip`}
      >
        <CartProvider>
          <Navbar />
          <CartSidebar />
          <div className="flex-1">{children}</div>
          <FloatingMobileCart />
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
