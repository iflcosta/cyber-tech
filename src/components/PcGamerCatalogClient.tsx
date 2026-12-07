"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Cpu,
  ExternalLink,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { brand } from "@/lib/brand";
import {
  PCGAMER_PROMO_CODE,
  buildPcGamerWhatsAppMessage,
  formatBRL,
  type ShowroomPC,
} from "@/lib/showroom";
import PcGamerWhatsAppButton from "./PcGamerWhatsAppButton";

const UPGRADE_CHIPS = [
  "Trocar Placa de Vídeo (GPU)",
  "Subir para 32GB RAM",
  "SSD 1TB / 2TB NVMe Gen4",
  "Watercooler 240mm / 360mm",
  "Incluir Monitor 144Hz / 180Hz",
  "Dar meu PC/Notebook usado na troca",
];

const FALLBACK_TIERS = [
  {
    index: "01",
    tier: "gamer" as const,
    sku: "TIER-FHD",
    badge: "MAIS PROCURADO · FULL HD",
    title: "PC Gamer Competitivo Full HD",
    spec: "Ryzen 5 5500 / 5600 · RTX 4060 ou RX 7600 8GB · 16GB DDR4 · SSD 1TB NVMe · Fonte 650W 80 Plus",
    runs: ["CS2 250+ FPS", "Valorant 300+ FPS", "GTA RP / FiveM", "Fortnite", "Warzone"],
    note: "Interesse no Tier 01 — PC Gamer Competitivo Full HD (faixa Ryzen 5 + RTX 4060 / RX 7600).",
  },
  {
    index: "02",
    tier: "gamer" as const,
    sku: "TIER-QHD",
    badge: "ALTO DESEMPENHO · ULTRA / 1440P",
    title: "PC Gamer Alto FPS & Streaming",
    spec: "Ryzen 7 / AM5 · RTX 4060 Ti / 5060 / 4070 · 32GB Dual-Channel · SSD 1TB Gen4 · Watercooler",
    runs: ["Warzone Ultra", "Cyberpunk / AAA", "Live Streaming", "Quad HD 1440p", "Edição 4K"],
    note: "Interesse no Tier 02 — PC Gamer Alto FPS & Streaming (Ryzen 7 / 32GB / GPU intermediária-alta).",
  },
  {
    index: "03",
    tier: "workstation" as const,
    sku: "TIER-PRO",
    badge: "ARQUITETURA · 3D · ENGENHARIA",
    title: "Workstation Render & Projetos",
    spec: "Ryzen 7 / Core i7 · NVIDIA RTX · 32GB/64GB RAM · SSD Gen4 Alta Velocidade · Gabinete Sóbrio",
    runs: ["AutoCAD", "Revit", "SketchUp", "Lumion", "Premiere / DaVinci"],
    note: "Interesse no Tier 03 — Workstation para Projetos 3D, Render e Edição Profissional.",
  },
];

function ChassisBlueprint({ tier }: { tier: "gamer" | "workstation" | "office" }) {
  if (tier === "office") {
    return (
      <svg
        viewBox="0 0 120 88"
        className="w-18 sm:w-20 h-14 sm:h-16 text-zinc-400 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="28" y="8" width="44" height="72" stroke="white" />
        <line x1="36" y1="18" x2="64" y2="18" />
        <line x1="36" y1="24" x2="54" y2="24" />
        <circle cx="62" cy="68" r="3" stroke="white" />
        <rect x="36" y="36" width="28" height="22" strokeDasharray="2 2" />
      </svg>
    );
  }
  if (tier === "workstation") {
    return (
      <svg
        viewBox="0 0 120 88"
        className="w-18 sm:w-20 h-14 sm:h-16 text-zinc-400 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="18" y="6" width="62" height="76" stroke="white" />
        <rect x="24" y="12" width="38" height="10" />
        <rect x="24" y="28" width="24" height="22" />
        <rect x="24" y="54" width="42" height="12" stroke="white" />
        <circle cx="92" cy="22" r="8" />
        <circle cx="92" cy="44" r="8" />
        <circle cx="92" cy="66" r="8" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 120 88"
      className="w-18 sm:w-20 h-14 sm:h-16 text-zinc-400 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="16" y="6" width="64" height="76" stroke="white" />
      <rect x="22" y="12" width="52" height="50" />
      <circle cx="38" cy="28" r="8" stroke="white" />
      <rect x="26" y="44" width="40" height="12" stroke="white" />
      <rect x="22" y="66" width="52" height="10" />
      <circle cx="92" cy="22" r="7" stroke="white" />
      <circle cx="92" cy="44" r="7" stroke="white" />
      <circle cx="92" cy="66" r="7" stroke="white" />
    </svg>
  );
}

export default function PcGamerCatalogClient({ pcs }: { pcs: ShowroomPC[] }) {
  const [filter, setFilter] = useState<"all" | "gamer" | "workstation" | "office">("all");
  const [selectedUpgrades, setSelectedUpgrades] = useState<string[]>([]);

  const counts = {
    all: pcs.length,
    gamer: pcs.filter((p) => p.tier === "gamer").length,
    workstation: pcs.filter((p) => p.tier === "workstation").length,
    office: pcs.filter((p) => p.tier === "office").length,
  };

  const filtered = filter === "all" ? pcs : pcs.filter((p) => p.tier === filter);

  const toggleUpgrade = (item: string) => {
    setSelectedUpgrades((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const customMessage = buildPcGamerWhatsAppMessage({
    upgrades: selectedUpgrades,
    customNote:
      selectedUpgrades.length === 0
        ? "Quero recomendação do melhor custo-benefício disponível hoje na loja."
        : undefined,
    pagePath: "/pcgamer",
  });

  return (
    <div className="space-y-12">
      {/* ================================================================= */}
      {/* CATÁLOGO AO VIVO DO ESTOQUE DA LOJA                               */}
      {/* ================================================================= */}
      <section id="setups" className="scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b-2 border-zinc-950">
          <div>
            <div className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
              01 // VITRINE PRONTA-ENTREGA · ATUALIZADA EM TEMPO REAL
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
              Setups Disponíveis na Bancada Hoje
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs font-mono text-zinc-700">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <strong>Teste ligado antes de levar</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <strong>Troca de peça na hora</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-zinc-950 shrink-0" />
              <strong>12% OFF PIX · até 10x s/ juros</strong>
            </span>
          </div>
        </div>

        {/* Abas de Filtro */}
        {pcs.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-zinc-300">
            <div className="grid grid-cols-2 sm:flex gap-1.5 w-full sm:w-auto">
              {[
                { id: "all" as const, label: `TODOS (${counts.all})` },
                { id: "gamer" as const, label: `PC GAMER (${counts.gamer})` },
                { id: "workstation" as const, label: `WORKSTATION (${counts.workstation})` },
                { id: "office" as const, label: `OFFICE (${counts.office})` },
              ].map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3.5 py-2 sm:py-1.5 font-mono text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer text-center ${
                      isActive
                        ? "bg-zinc-950 text-white border-zinc-950"
                        : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <a
              href="#personalizar"
              className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-950 underline underline-offset-4 hover:text-zinc-600 text-center sm:text-right"
            >
              Quer trocar alguma peça? Personalize abaixo ↓
            </a>
          </div>
        )}

        {/* Grade de PCs Reais do ERP */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-zinc-300 border-x border-b border-zinc-300 bg-white">
            {filtered.map((pc) => {
              const waMessage = buildPcGamerWhatsAppMessage({
                pc,
                pagePath: `/pcgamer/${pc.slug}`,
              });
              const targetPhone = pc.whatsappOverride || brand.whatsapp;

              return (
                <article
                  key={pc.id}
                  className="flex flex-col justify-between bg-white hover:bg-zinc-50/80 transition-colors"
                >
                  <div>
                    {pc.imageUrl ? (
                      <Link
                        href={`/pcgamer/${pc.slug}`}
                        className="block relative aspect-[16/10] w-full bg-zinc-950 border-b border-zinc-300 overflow-hidden group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={pc.imageUrl}
                          alt={`${pc.name} — ${pc.cpu} e ${pc.gpu}`}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                        <div className="absolute top-2.5 left-2.5 bg-black/90 text-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase border border-zinc-700">
                          {pc.badge} · {pc.inStockQty} UN.
                        </div>
                        <div className="absolute bottom-2.5 right-2.5 bg-white/95 text-black px-2 py-0.5 font-mono text-[10px] font-bold uppercase border border-zinc-900">
                          {pc.sku}
                        </div>
                      </Link>
                    ) : (
                      <Link
                        href={`/pcgamer/${pc.slug}`}
                        className="bg-zinc-950 text-white p-4 sm:p-5 border-b border-zinc-300 flex items-center justify-between gap-3 group"
                      >
                        <div>
                          <span className="inline-block font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-white text-black mb-1.5">
                            {pc.badge} · {pc.inStockQty} UN.
                          </span>
                          <div className="font-mono text-xs font-bold text-zinc-200 uppercase">
                            {pc.tierLabel}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-400 mt-1">
                            CÓD. {pc.sku}
                          </div>
                        </div>
                        <ChassisBlueprint tier={pc.tier} />
                      </Link>
                    )}

                    <div className="p-4 sm:p-6 pb-0">
                      <Link href={`/pcgamer/${pc.slug}`} className="group block mb-1">
                        <h3 className="text-lg sm:text-xl font-extrabold text-zinc-950 tracking-tight group-hover:underline underline-offset-4">
                          {pc.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-zinc-600 line-clamp-2 mb-3.5">
                        {pc.subtitle}
                      </p>

                      {/* Grid Técnico Completo */}
                      <div className="grid grid-cols-2 gap-px bg-zinc-300 border border-zinc-300 text-xs mb-3.5">
                        <div className="col-span-2 sm:col-span-1 bg-zinc-50 p-2.5 min-w-0">
                          <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                            PROCESSADOR (CPU)
                          </span>
                          <strong
                            className="font-bold text-zinc-950 block leading-snug sm:truncate"
                            title={pc.cpu}
                          >
                            {pc.cpu}
                          </strong>
                        </div>
                        <div className="col-span-2 sm:col-span-1 bg-zinc-50 p-2.5 min-w-0">
                          <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                            PLACA DE VÍDEO (GPU)
                          </span>
                          <strong
                            className="font-bold text-zinc-950 block leading-snug sm:truncate"
                            title={pc.gpu}
                          >
                            {pc.gpu}
                          </strong>
                        </div>
                        <div className="col-span-1 bg-zinc-50 p-2.5 min-w-0">
                          <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                            MEMÓRIA RAM
                          </span>
                          <strong
                            className="font-bold text-zinc-900 block leading-snug sm:truncate"
                            title={pc.ram}
                          >
                            {pc.ram}
                          </strong>
                        </div>
                        <div className="col-span-1 bg-zinc-50 p-2.5 min-w-0">
                          <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                            SSD NVME
                          </span>
                          <strong
                            className="font-bold text-zinc-900 block leading-snug sm:truncate"
                            title={pc.storage}
                          >
                            {pc.storage}
                          </strong>
                        </div>
                        <div className="col-span-2 bg-zinc-50 p-2.5 min-w-0">
                          <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                            FONTE & GABINETE
                          </span>
                          <strong
                            className="font-bold text-zinc-800 block leading-snug truncate"
                            title={pc.psuCase}
                          >
                            {pc.psuCase}
                          </strong>
                        </div>
                      </div>

                      {pc.fpsSummary && (
                        <div className="mb-3 px-2.5 py-1.5 bg-zinc-950 text-white font-mono text-[11px] font-bold">
                          FPS: {pc.fpsSummary}
                        </div>
                      )}

                      {pc.runsTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-4">
                          {pc.runsTags.slice(0, 5).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-zinc-100 border border-zinc-300 font-mono text-[10px] font-bold text-zinc-700"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 sm:p-6 pt-0 space-y-2.5">
                    <div className="pt-3 border-t border-zinc-200">
                      {pc.priceCash && pc.pricing ? (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-zinc-400 line-through">
                              De {formatBRL(pc.pricing.listPrice)}
                            </span>
                            <span className="font-mono text-[10px] font-bold uppercase bg-zinc-950 text-white px-2 py-0.5">
                              {pc.pricing.pixDiscountPct}% OFF NO PIX
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-2xl font-black text-zinc-950 leading-none">
                              {formatBRL(pc.priceCash)}
                            </span>
                            <span className="font-mono text-[10px] uppercase text-zinc-500">
                              À vista no PIX
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-700 leading-snug pt-0.5">
                            <strong className="text-zinc-950">
                              10x de {formatBRL(pc.pricing.maxInstallmentValue)} sem juros
                            </strong>{" "}
                            · ou {formatBRL(pc.pricing.credit1xPrice)} em 1x ({pc.pricing.credit1xDiscountPct}% OFF)
                          </p>
                        </div>
                      ) : pc.priceCash ? (
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] uppercase text-zinc-500 block">
                              À Vista no PIX
                            </span>
                            <span className="text-2xl font-black text-zinc-950">
                              {formatBRL(pc.priceCash)}
                            </span>
                          </div>
                          {pc.priceInstallment && (
                            <span className="text-[11px] text-zinc-600 text-right max-w-[165px]">
                              {pc.priceInstallment}
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-zinc-900">{pc.priceInstallment}</p>
                      )}
                    </div>

                    <PcGamerWhatsAppButton
                      phone={targetPhone}
                      message={waMessage}
                      source="pcgamer_card_wa"
                      sku={pc.sku}
                      pcName={pc.name}
                      priceCash={pc.priceCash}
                      pagePath={`/pcgamer/${pc.slug}`}
                      className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-3.5 px-4 text-xs flex items-center justify-center gap-2 transition-colors min-h-[46px]"
                      ariaLabel={`Reservar ${pc.name} no WhatsApp`}
                    >
                      <span>Reservar / Ver Fotos no WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </PcGamerWhatsAppButton>

                    <Link
                      href={`/pcgamer/${pc.slug}`}
                      className="w-full border border-zinc-900 bg-white hover:bg-zinc-100 text-zinc-950 font-mono font-bold uppercase tracking-wider py-2.5 px-4 text-[11px] flex items-center justify-center gap-1.5 transition-colors min-h-[40px]"
                    >
                      <span>Ver Ficha Completa & Personalizar</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Estado inteligente quando o filtro está vazio ou estoque está sendo atualizado */
          <div className="border-x border-b border-zinc-300 bg-white">
            <div className="p-4 sm:p-5 bg-zinc-50 border-b border-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-800 uppercase">
                <Cpu className="w-4 h-4 shrink-0" />
                <span>
                  {pcs.length === 0
                    ? "Atualizando novas máquinas na bancada — consulte as linhas disponíveis hoje ou encomende sob medida:"
                    : "Nenhum setup nesta categoria agora — veja nossas linhas sob medida ou clique em TODOS acima."}
                </span>
              </div>
              {pcs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="font-mono text-xs font-bold uppercase underline underline-offset-4 text-zinc-950 cursor-pointer shrink-0"
                >
                  Mostrar Todos ({pcs.length})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-zinc-300">
              {FALLBACK_TIERS.map((line) => (
                <div key={line.index} className="p-4 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="bg-zinc-950 text-white p-4 mb-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-display text-2xl font-black text-white block leading-none mb-1">
                          {line.index}
                        </span>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-300 block">
                          {line.badge}
                        </span>
                      </div>
                      <ChassisBlueprint tier={line.tier} />
                    </div>

                    <h3 className="text-lg font-extrabold text-zinc-950 mb-1.5">
                      {line.title}
                    </h3>
                    <p className="font-mono text-xs font-bold text-zinc-700 mb-3 leading-snug">
                      {line.spec}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-5">
                      {line.runs.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 bg-zinc-100 border border-zinc-300 font-mono text-[10px] font-bold text-zinc-700"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <PcGamerWhatsAppButton
                    phone={brand.whatsapp}
                    message={buildPcGamerWhatsAppMessage({
                      customNote: line.note,
                      pagePath: "/pcgamer",
                    })}
                    source={`pcgamer_fallback_${line.sku}`}
                    sku={line.sku}
                    pcName={line.title}
                    pagePath="/pcgamer"
                    className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-3.5 px-4 text-xs flex items-center justify-center gap-2 transition-colors min-h-[46px]"
                  >
                    <span>Cotar Hoje no WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </PcGamerWhatsAppButton>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* BLOCO INTERATIVO — TROCA DE PEÇAS & CONSULTORIA SOB MEDIDA        */}
      {/* ================================================================= */}
      <section
        id="personalizar"
        className="scroll-mt-24 border-2 border-zinc-950 bg-[#09090b] text-white p-5 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              <SlidersHorizontal className="w-3.5 h-3.5 text-white" />
              <span>02 // PERSONALIZAÇÃO & TROCA DE PEÇAS NA HORA</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Gostou de um PC, mas quer trocar a Placa de Vídeo, RAM ou SSD?
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl">
              Aqui você não fica preso a configuração fechada de site grande. Ajustamos memória,
              armazenamento, refrigeração ou placa de vídeo na nossa bancada e entregamos a máquina
              pronta e testada. Selecione o que você quer ajustar:
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {UPGRADE_CHIPS.map((chip) => {
                const active = selectedUpgrades.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleUpgrade(chip)}
                    className={`px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? "bg-white text-black border-white"
                        : "bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500 hover:text-white"
                    }`}
                  >
                    {active ? `✓ ${chip}` : `+ ${chip}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 border border-zinc-800 bg-zinc-950 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-white">
              <Sparkles className="w-4 h-4 text-white shrink-0" />
              <span>BÔNUS EXCLUSIVO DESTA PÁGINA</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Ao iniciar seu atendimento por aqui com o código{" "}
              <strong className="text-white font-mono bg-zinc-800 px-1.5 py-0.5">
                {PCGAMER_PROMO_CODE}
              </strong>
              , seu PC já sai da loja com{" "}
              <strong className="text-white">
                otimização Windows/BIOS + até 3 jogos instalados grátis
              </strong>{" "}
              (CS2, Valorant, Fortnite, GTA V ou jogos da sua conta).
            </p>

            <PcGamerWhatsAppButton
              phone={brand.whatsapp}
              message={customMessage}
              source="pcgamer_customizer_wa"
              sku="CUSTOM"
              pcName="PC Gamer Personalizado"
              pagePath="/pcgamer"
              upgrades={selectedUpgrades}
              className="w-full bg-white hover:bg-zinc-200 text-black font-mono font-bold uppercase tracking-wider py-4 px-5 text-xs flex items-center justify-center gap-2 transition-colors min-h-[48px]"
            >
              <span>
                {selectedUpgrades.length > 0
                  ? `Cotar Personalização (${selectedUpgrades.length}) no WhatsApp`
                  : "Falar com Especialista em PC Gamer"}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </PcGamerWhatsAppButton>

            <div className="text-[11px] font-mono text-zinc-400 text-center">
              Resposta rápida · Sem compromisso · Loja física em Bragança Paulista
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
