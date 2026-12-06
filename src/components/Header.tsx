"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, Search, Phone, Gamepad2 } from "lucide-react";
import { brand } from "@/lib/brand";
import CyberLogo from "./CyberLogo";
import TrackedWhatsAppLink from "./TrackedWhatsAppLink";

const TELAS_URL = "https://telas.cyberinformatica.tech";

const NAV_ITEMS = [
  { href: "/#pc-builder", label: "PC Builder", mobileLabel: "PC Builder (Monte seu PC)", sectionId: "pc-builder" },
  { href: "/suporte-ti", label: "Suporte TI", mobileLabel: "Suporte em TI para Empresas", sectionId: "suporte-ti" },
  { href: "/#servicos", label: "Serviços", mobileLabel: "Serviços & Mezanino (2 Andares)", sectionId: "servicos" },
  { href: "/#localizacao", label: "Localização", mobileLabel: "Endereço & Garantia 90 Dias", sectionId: "localizacao" },
];

export default function Header() {
  const pathname = usePathname();
  const isPcGamerRoute = pathname?.startsWith("/pcgamer") ?? false;
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const headerWhatsappMessage =
    "Olá! Vim pelo site da Cyber Informática e gostaria de falar com a equipe.";

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;

    const sections = NAV_ITEMS.map((item) => document.getElementById(item.sectionId)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -50% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800 text-white">
      {/* Faixa Superior Monocromática (Balanceada em 360px Mobile & Desktop) */}
      <div className="bg-black border-b border-zinc-900 py-1.5 px-4 sm:px-6 lg:px-8 text-[10px] sm:text-[11px] font-mono text-zinc-400">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 truncate">
            <span className="text-white font-bold uppercase tracking-wider">
              CYBER INFORMÁTICA — 10 ANOS
            </span>
            <span className="hidden md:inline text-zinc-700">/</span>
            <span className="hidden md:inline text-zinc-400">
              Rua Coronel Teófilo Leme, 967 — Centro, Bragança Paulista
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="sm:hidden text-zinc-300 font-semibold">
              CENTRO · BRAGANÇA
            </span>
            <span className="hidden sm:inline text-zinc-400">
              SEG–SEX 09H–18H · SÁB 09H–13H
            </span>
            <span className="hidden md:inline text-zinc-700">/</span>
            <a
              href={`tel:+${brand.landline}`}
              className="hidden md:inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
              title={`Ligar para o Telefone Fixo: ${brand.landlineFormatted}`}
            >
              <Phone className="w-3 h-3 text-zinc-400" />
              <span>FIXO: {brand.landlineFormatted}</span>
            </a>
            <span className="hidden lg:inline text-zinc-700">/</span>
            <span className="hidden lg:inline text-zinc-200 font-semibold">
              GARANTIA LEGAL CDC 90 DIAS
            </span>
          </div>
        </div>
      </div>

      {/* Barra Principal */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-15 sm:h-18 gap-2">
          <Link href="/" className="flex items-center focus:outline-none shrink-0">
            <CyberLogo height={30} variant="dark" />
          </Link>

          {/* Navegação Editorial Desktop */}
          <nav className="hidden xl:flex items-center gap-1 text-xs font-medium">
            <Link
              href="/pcgamer"
              className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 mr-1 font-mono text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                isPcGamerRoute
                  ? "bg-white text-black border-white"
                  : "bg-zinc-900 text-white border-zinc-600 hover:bg-white hover:text-black hover:border-white"
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
              <span>PC Gamer</span>
            </Link>

            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap px-3 py-1.5 transition-colors border-b-2 font-mono text-[11px] uppercase tracking-wider ${
                    isActive
                      ? "text-white font-bold border-white"
                      : "text-zinc-400 hover:text-white border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <a
              href={TELAS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap inline-flex items-center gap-1 text-zinc-300 hover:text-white border-l border-zinc-800 pl-3 ml-2 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors"
              title="Troca só do Vidro — Tela Original (2º Andar)"
            >
              <span>Telas Originais</span>
              <ArrowUpRight size={13} className="text-zinc-500" />
            </a>
          </nav>

          {/* Ações à Direita (Dimensionadas para 360px sem aperto) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/pcgamer"
              className={`hidden sm:inline-flex xl:hidden items-center gap-1.5 px-3 py-2 border text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px] ${
                isPcGamerRoute
                  ? "bg-white text-black border-white"
                  : "bg-zinc-900 hover:bg-white hover:text-black border-zinc-600 text-white"
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
              <span>PC Gamer</span>
            </Link>

            <Link
              href="/status"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px]"
            >
              <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="hidden sm:inline">Consultar OS</span>
              <span className="sm:hidden">OS</span>
            </Link>

            <a
              href={`tel:+${brand.landline}`}
              className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px]"
              title={`Ligar para o Telefone Fixo: ${brand.landlineFormatted}`}
            >
              <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="hidden md:inline">{brand.landlineFormatted}</span>
              <span className="md:hidden">Fixo</span>
            </a>

            <TrackedWhatsAppLink
              phone={brand.whatsapp}
              message={headerWhatsappMessage}
              source="header_btn"
              className="inline-flex items-center gap-1 bg-white hover:bg-zinc-200 text-black font-mono font-bold uppercase tracking-wider py-2 px-2.5 sm:px-4 text-[11px] sm:text-xs transition-colors min-h-[38px]"
              ariaLabel="Falar com a Loja no WhatsApp"
            >
              <span>WhatsApp</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </TrackedWhatsAppLink>

            <button
              onClick={() => setOpen(!open)}
              className="xl:hidden w-10 h-10 flex items-center justify-center text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 focus:outline-none transition-colors cursor-pointer shrink-0"
              aria-label={open ? "Fechar Menu" : "Abrir Menu"}
              aria-expanded={open}
            >
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Mobile */}
      {open && (
        <div className="xl:hidden bg-[#09090b] border-t border-zinc-800 px-4 py-5 text-xs">
          <div className="flex flex-col divide-y divide-zinc-800 border-y border-zinc-800 mb-5">
            <Link
              href="/pcgamer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between font-mono font-bold uppercase tracking-wider bg-white text-black px-3 py-3.5 my-2 transition-colors hover:bg-zinc-200"
            >
              <span className="inline-flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>PC Gamer — Vitrine Pronta-Entrega</span>
              </span>
              <span className="font-mono">&rarr;</span>
            </Link>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between font-bold text-zinc-200 hover:text-white py-3.5 transition-colors"
              >
                <span>{item.mobileLabel || item.label}</span>
                <span className="font-mono text-zinc-500">&rarr;</span>
              </Link>
            ))}
            <a
              href={TELAS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between font-bold text-zinc-300 hover:text-white py-3.5 transition-colors"
            >
              <span>Troca só do Vidro — Salve sua Tela Original (2º Andar)</span>
              <ArrowUpRight className="w-4 h-4 text-zinc-500 shrink-0" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Link
              href="/status"
              onClick={() => setOpen(false)}
              className="border border-zinc-700 bg-zinc-900 py-3 px-2 text-center font-mono font-bold uppercase tracking-wider text-white text-[11px] flex flex-col items-center justify-center gap-1 min-h-[46px]"
            >
              <Search className="w-3.5 h-3.5 text-zinc-400" />
              <span>OS</span>
            </Link>
            <a
              href={`tel:+${brand.landline}`}
              onClick={() => setOpen(false)}
              className="border border-zinc-700 bg-zinc-900 py-3 px-2 text-center font-mono font-bold uppercase tracking-wider text-white text-[11px] flex flex-col items-center justify-center gap-1 min-h-[46px]"
            >
              <Phone className="w-3.5 h-3.5 text-zinc-400" />
              <span>Fixo</span>
            </a>
            <TrackedWhatsAppLink
              phone={brand.whatsapp}
              message={headerWhatsappMessage}
              source="header_drawer"
              className="bg-white text-black py-3 px-2 text-center font-mono font-bold uppercase tracking-wider text-[11px] flex flex-col items-center justify-center gap-1 min-h-[46px]"
            >
              <span className="flex items-center gap-0.5">
                <span>WhatsApp</span>
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </TrackedWhatsAppLink>
          </div>
        </div>
      )}
    </header>
  );
}
