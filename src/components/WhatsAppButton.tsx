"use client";

import Link from "next/link";
import { brand } from "@/lib/brand";
import { trackWhatsAppClick } from "@/lib/gtag";
import { ArrowUpRight, Gamepad2 } from "lucide-react";

export default function WhatsAppButton() {
  const handleClick = () => {
    trackWhatsAppClick("floating_button");
  };

  const whatsappUrl = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(
    "Olá! Vim pelo site da Cyber Informática e gostaria de um orçamento ou informação sobre computadores/manutenção."
  )}`;

  return (
    <>
      {/* Desktop Sharp Monochrome Floating Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white border-2 border-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#000000] transition-colors no-print"
        aria-label="Falar com a loja pelo WhatsApp"
      >
        <span>WhatsApp Balcão</span>
        <ArrowUpRight className="w-4 h-4" />
      </a>

      {/* Mobile Sticky Bottom Conversion Bar (0px radius, safe-area aware) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-t border-zinc-800 px-2.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2 no-print">
        <Link
          href="/pcgamer"
          className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-mono text-[11px] font-bold uppercase tracking-wider py-3 px-3 flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <Gamepad2 className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
          <span>PC Gamer</span>
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="bg-white hover:bg-zinc-200 text-black font-mono text-[11px] font-bold uppercase tracking-wider py-3 px-3 flex items-center justify-center gap-1 min-h-[44px]"
        >
          <span>WhatsApp Loja</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>
    </>
  );
}