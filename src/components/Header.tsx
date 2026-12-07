"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, Search, Phone, Gamepad2 } from "lucide-react";
import { brand } from "@/lib/brand";
import CyberLogo from "./CyberLogo";
import TrackedWhatsAppLink from "./TrackedWhatsAppLink";

interface NavItem {
  href: string;
  label: string;
  mobileLabel: string;
  sectionId?: string;
  routePrefix?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/#servicos",
    label: "PC & Notebook",
    mobileLabel: "Manutenção PC & Notebook (1º Andar)",
    sectionId: "servicos",
  },
  {
    href: "/#celulares",
    label: "Celulares",
    mobileLabel: "Manutenção de Celulares (2º Andar)",
  },
  {
    href: "/suporte-ti",
    label: "Suporte TI",
    mobileLabel: "Suporte em TI para Empresas",
    routePrefix: "/suporte-ti",
  },
  {
    href: "/#localizacao",
    label: "Localização",
    mobileLabel: "Endereço & Garantia 90 Dias",
    sectionId: "localizacao",
  },
];

export default function Header() {
  const pathname = usePathname();
  const isPcGamerRoute = pathname?.startsWith("/pcgamer") ?? false;
  const isStatusRoute = pathname?.startsWith("/status") ?? false;
  const isHomeRoute = pathname === "/";

  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const headerWhatsappMessage =
    "Olá! Vim pelo site da Cyber Informática e gostaria de falar com a equipe.";

  useEffect(() => {
    if (
      !isHomeRoute ||
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observedIds = NAV_ITEMS.map((item) => item.sectionId).filter(
      (id): id is string => Boolean(id)
    );
    const sections = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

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
  }, [isHomeRoute]);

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

          {/* Navegação Editorial Desktop (visível já a partir de 1024px / lg) */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-medium">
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
              const isActive = item.routePrefix
                ? (pathname?.startsWith(item.routePrefix) ?? false)
                : isHomeRoute && Boolean(item.sectionId) && activeSection === item.sectionId;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap px-2.5 xl:px-3 py-1.5 transition-colors border-b-2 font-mono text-[11px] uppercase tracking-wider ${
                    isActive
                      ? "text-white font-bold border-white"
                      : "text-zinc-400 hover:text-white border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Ações à Direita */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/pcgamer"
              className={`hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3 py-2 border text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px] ${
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
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 border text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px] ${
                isStatusRoute
                  ? "bg-white text-black border-white"
                  : "bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-100"
              }`}
            >
              <Search
                className={`w-3.5 h-3.5 shrink-0 ${
                  isStatusRoute ? "text-black" : "text-zinc-400"
                }`}
              />
              <span className="hidden sm:inline">Consultar OS</span>
              <span className="sm:hidden">OS</span>
            </Link>

            {/* Telefone fixo no mobile (no desktop já aparece clicável na faixa superior) */}
            <a
              href={`tel:+${brand.landline}`}
              className="md:hidden inline-flex items-center gap-1.5 px-2 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors min-h-[38px]"
              title={`Ligar para o Telefone Fixo: ${brand.landlineFormatted}`}
            >
              <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>Fixo</span>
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
              className="lg:hidden w-10 h-10 flex items-center justify-center text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 focus:outline-none transition-colors cursor-pointer shrink-0"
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
        <div className="lg:hidden bg-[#09090b] border-t border-zinc-800 px-4 py-5 text-xs">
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
                <span>{item.mobileLabel}</span>
                <span className="font-mono text-zinc-500">&rarr;</span>
              </Link>
            ))}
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
