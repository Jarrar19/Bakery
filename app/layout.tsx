"use client";

import { DM_Sans, Fredoka } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${fredoka.variable} antialiased font-body`}>
        <CartProvider>
          <Navbar />
          <CartSidebar />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}