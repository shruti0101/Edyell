import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";

export default function SocialSupportActions() {
  return (
    <div className="fixed bottom-6 right-4 z-50 flex flex-col gap-3 md:bottom-8 md:right-6">
      <Link
        href="https://wa.me/919321935357?text=Hi%20EDYELL%2C%20I%20need%20support."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group flex items-center gap-2 rounded-full bg-[#25D366] px-3 py-3 text-white shadow-[0_10px_25px_rgba(37,211,102,0.35)] transition-all duration-200 hover:scale-105 hover:shadow-[0_12px_28px_rgba(37,211,102,0.45)]"
      >
        <MessageCircle size={20} strokeWidth={2} />
        <span className="hidden text-xs font-semibold uppercase tracking-[0.12em] md:inline">
          WhatsApp
        </span>
      </Link>

      <Link
        href="tel:+919321935357"
        aria-label="Call now"
        className="group flex items-center gap-2 rounded-full bg-[#111111] px-3 py-3 text-white shadow-[0_10px_25px_rgba(17,17,17,0.24)] transition-all duration-200 hover:scale-105 hover:shadow-[0_12px_28px_rgba(17,17,17,0.32)]"
      >
        <Phone size={20} strokeWidth={2} />
        <span className="hidden text-xs font-semibold uppercase tracking-[0.12em] md:inline">
          Call Now
        </span>
      </Link>
    </div>
  );
}
