
"use client";

import Link from "next/link";
import {  Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function SocialSupportActions() {
  return (
    <div className="fixed bottom-6 right-4 z-50 flex flex-col gap-3 md:bottom-8 md:right-6">
      {/* WhatsApp */}
      <Link
        href="https://wa.me/8882786235?text=Hi%20EDYELL%2C%20I%20need%20support."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group flex h-12 w-12 items-center justify-center rounded-full border border-white bg-[#25D366] text-white shadow-[0_4px_14px_rgba(0,0,0,0.16)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_7px_20px_rgba(37,211,102,0.3)] active:scale-95"
      >
     <FaWhatsapp size={30} 
      
          strokeWidth={2}
          className="transition-transform duration-300 group-hover:scale-110"
        />
      </Link>

      {/* Phone */}
      <Link
        href="tel:+918882786235"
        aria-label="Call EDYELL"
        className="group flex h-12 w-12 items-center justify-center rounded-full border border-white text-white bg-[#DA291C] shadow-[0_4px_14px_rgba(0,0,0,0.16)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#DA291C] hover:text-white hover:shadow-[0_7px_20px_rgba(218,41,28,0.25)] active:scale-95"
      >
        <Phone
          size={24}
          strokeWidth={2}
          className="transition-transform duration-300 group-hover:scale-110"
        />
      </Link>
    </div>
  );
}
