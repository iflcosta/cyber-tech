"use client";

import { useState } from "react";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, Copy, CreditCard, Sparkles } from "lucide-react";
import { brand } from "@/lib/brand";
import {
  PCGAMER_PROMO_CODE,
  buildPcGamerWhatsAppMessage,
  formatBRL,
  type ShowroomPC,
} from "@/lib/showroom";
import PcGamerWhatsAppButton from "./PcGamerWhatsAppButton";

const QUICK_UPGRADES = [
  "Subir para 32GB RAM",
  "SSD 1TB / 2TB NVMe",
  "Trocar Placa de Vídeo",
  "Adicionar Watercooler",
  "Incluir Monitor Gamer",
  "Avaliar usado na troca",
];

export default function PcGamerDetailClient({ pc }: { pc: ShowroomPC }) {
  const [selectedUpgrades, setSelectedUpgrades] = useState<string[]>([]);
  const [showInstallments, setShowInstallments] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleUpgrade = (label: string) => {
    setSelectedUpgrades((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const targetPhone = pc.whatsappOverride || brand.whatsapp;
  const waMessage = buildPcGamerWhatsAppMessage({
    pc,
    upgrades: selectedUpgrades,
    pagePath: `/pcgamer/${pc.slug}`,
  });

  const handleCopyLink = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : `${brand.url}/pcgamer/${pc.slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="border-2 border-zinc-950 bg-white p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-200">
        <span className="font-mono text-[11px] font-bold uppercase bg-zinc-950 text-white px-2.5 py-1">
          {pc.badge} · {pc.inStockQty > 0 ? `${pc.inStockQty} UN.` : "CONSULTAR"}
        </span>
        <span className="font-mono text-xs font-bold text-zinc-500">CÓD. {pc.sku}</span>
      </div>

      {/* Preço estilo Kabum: 12% OFF no PIX + desconto progressivo de 10% (1x) até 10x sem juros */}
      <div className="space-y-3">
        {pc.priceCash && pc.pricing ? (
          <>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-zinc-400 line-through">
                  De {formatBRL(pc.pricing.listPrice)}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase bg-zinc-950 text-white px-2 py-0.5">
                  {pc.pricing.pixDiscountPct}% OFF NO PIX
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-zinc-950 tracking-tight leading-none">
                {formatBRL(pc.priceCash)}
              </div>
              <p className="font-mono text-[11px] text-zinc-600">
                À vista no PIX (12% de desconto)
              </p>
            </div>

            <div className="border border-zinc-300 bg-zinc-50 p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-600">No cartão 1x (10% OFF):</span>
                <strong className="font-mono text-zinc-950">
                  {formatBRL(pc.pricing.credit1xPrice)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-600">Em até 10x sem juros:</span>
                <strong className="font-mono text-zinc-950">
                  10x de {formatBRL(pc.pricing.maxInstallmentValue)}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallments((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-zinc-300 hover:border-zinc-900 bg-white font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-800 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span>Ver parcelas de 1x a 10x (desconto progressivo)</span>
              </span>
              {showInstallments ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>

            {showInstallments && (
              <div className="border border-zinc-300 divide-y divide-zinc-200 text-xs font-mono bg-white">
                {pc.pricing.installments.map((opt) => (
                  <div
                    key={opt.installments}
                    className="px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="font-bold text-zinc-950">
                      {opt.installments}x de {formatBRL(opt.installmentValue)}
                    </span>
                    <span className="text-[11px] text-zinc-600 text-right">
                      {formatBRL(opt.totalPrice)}{" "}
                      <strong className="text-zinc-950">
                        {opt.discountPct > 0 ? `(${opt.discountPct}% OFF)` : "(sem juros)"}
                      </strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : pc.priceCash ? (
          <>
            <span className="font-mono text-[11px] font-bold uppercase text-zinc-500 block">
              Valor à Vista no PIX
            </span>
            <div className="text-3xl sm:text-4xl font-black text-zinc-950 tracking-tight">
              {formatBRL(pc.priceCash)}
            </div>
            {pc.priceInstallment && (
              <p className="text-xs sm:text-sm text-zinc-600 mt-1">{pc.priceInstallment}</p>
            )}
          </>
        ) : (
          <p className="text-sm font-bold text-zinc-900">{pc.priceInstallment}</p>
        )}
      </div>

      {/* Opcional: Upgrades rápidos antes de ir para o WhatsApp */}
      <div className="pt-4 border-t border-zinc-200 space-y-2.5">
        <span className="font-mono text-[11px] font-bold uppercase text-zinc-700 block">
          Quer personalizar este setup antes de levar? (Opcional)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_UPGRADES.map((item) => {
            const active = selectedUpgrades.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleUpgrade(item)}
                className={`px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-zinc-50 text-zinc-700 border-zinc-300 hover:bg-zinc-100"
                }`}
              >
                {active ? `✓ ${item}` : `+ ${item}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Código CYBER-FPS */}
      <div className="bg-zinc-950 text-white p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <Sparkles className="w-4 h-4 text-white shrink-0" />
          <span>
            Código <strong className="font-mono">{PCGAMER_PROMO_CODE}</strong> incluso: otimização +
            3 jogos grátis
          </span>
        </div>
      </div>

      {/* Botões de Ação */}
      <div className="space-y-2.5">
        <PcGamerWhatsAppButton
          phone={targetPhone}
          message={waMessage}
          source="pcgamer_setup_detail_wa"
          sku={pc.sku}
          pcName={pc.name}
          priceCash={pc.priceCash}
          pagePath={`/pcgamer/${pc.slug}`}
          upgrades={selectedUpgrades}
          className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-4 px-5 text-xs flex items-center justify-center gap-2 transition-colors min-h-[50px]"
          ariaLabel={`Reservar ${pc.name} agora no WhatsApp`}
        >
          <span>
            {selectedUpgrades.length > 0
              ? `Reservar + ${selectedUpgrades.length} Ajuste(s) no WhatsApp`
              : "Reservar / Testar na Loja via WhatsApp"}
          </span>
          <ArrowUpRight className="w-4 h-4 shrink-0" />
        </PcGamerWhatsAppButton>

        <button
          type="button"
          onClick={handleCopyLink}
          className="w-full border border-zinc-900 bg-white hover:bg-zinc-100 text-zinc-950 font-mono font-bold uppercase tracking-wider py-3 px-4 text-[11px] flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Link Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>Copiar Link Direto deste Setup</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
