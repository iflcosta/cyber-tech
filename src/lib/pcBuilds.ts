import { calculateKabumPricing, formatBRL, PCGAMER_PROMO_CODE } from "./showroom";

export type PcBuildStatus = "recipe" | "buying" | "building" | "published" | "sold";
export type PcBuildTier = "gamer" | "workstation" | "office";
export type CommissionMode = "profit_pct" | "pix_pct" | "fixed";

export type PartSlotKey =
  | "cpu"
  | "motherboard"
  | "gpu"
  | "ram"
  | "storage"
  | "psu"
  | "case"
  | "cooler";

export interface PcBuildPart {
  slot: PartSlotKey;
  label: string;
  name: string;
  url?: string;
  backup_url?: string;
  supplier?: string;
  cost: number;
  bought: boolean;
  in_crate: boolean;
  serial?: string;
}

export interface PcBuildRecord {
  id: string;
  sku: string;
  slug: string;
  status: PcBuildStatus;
  tier: PcBuildTier;
  title: string;
  subtitle: string | null;
  cpu_spec: string;
  gpu_spec: string;
  motherboard_spec: string | null;
  ram_spec: string;
  storage_spec: string;
  psu_spec: string;
  case_spec: string;
  cooler_spec: string | null;
  fps_summary: string | null;
  runs_tags: string[];
  photos: string[];
  whatsapp_override: string | null;
  parts: PcBuildPart[];
  serials_photo: string | null;
  extra_cost: number;
  total_cost: number;
  price_pix: number;
  notes: string | null;
  commission_mode: CommissionMode;
  commission_rate: number;
  sold_at: string | null;
  sold_payment_method: string | null;
  sold_gross_amount: number | null;
  sold_net_amount: number | null;
  sold_buyer_name: string | null;
  commission_amount: number | null;
  commission_paid: boolean;
  commission_paid_at: string | null;
  marketplace_paused: boolean;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_PART_SLOTS: Array<{ slot: PartSlotKey; label: string }> = [
  { slot: "cpu", label: "Processador (CPU)" },
  { slot: "motherboard", label: "Placa-Mãe" },
  { slot: "gpu", label: "Placa de Vídeo (GPU)" },
  { slot: "ram", label: "Memória RAM" },
  { slot: "storage", label: "Armazenamento (SSD)" },
  { slot: "psu", label: "Fonte" },
  { slot: "case", label: "Gabinete" },
  { slot: "cooler", label: "Cooler / Fans" },
];

export function createEmptyParts(): PcBuildPart[] {
  return DEFAULT_PART_SLOTS.map(({ slot, label }) => ({
    slot,
    label,
    name: "",
    url: "",
    backup_url: "",
    supplier: "",
    cost: 0,
    bought: false,
    in_crate: false,
    serial: "",
  }));
}

export function roundMoney(v: number): number {
  return Math.round((Number(v) || 0) * 100) / 100;
}

export function sumPartsCost(parts: PcBuildPart[], extraCost = 0): number {
  const partsSum = parts.reduce((acc, p) => acc + (Number(p.cost) || 0), 0);
  return roundMoney(partsSum + (Number(extraCost) || 0));
}

export interface BuildFinancials {
  totalCost: number;
  baseRevenue: number;
  grossProfit: number;
  marginPct: number;
  commissionAmount: number;
  storeNetProfit: number;
}

export function computeBuildFinancials(params: {
  totalCost: number;
  pricePix: number;
  soldNetAmount?: number | null;
  commissionMode: CommissionMode;
  commissionRate: number;
}): BuildFinancials {
  const totalCost = Math.max(0, roundMoney(params.totalCost));
  const baseRevenue = Math.max(
    0,
    roundMoney(
      params.soldNetAmount !== undefined && params.soldNetAmount !== null
        ? params.soldNetAmount
        : params.pricePix
    )
  );
  const grossProfit = roundMoney(baseRevenue - totalCost);
  const marginPct = baseRevenue > 0 ? roundMoney((grossProfit / baseRevenue) * 100) : 0;

  let commissionAmount = 0;
  const rate = Math.max(0, Number(params.commissionRate) || 0);

  if (params.commissionMode === "profit_pct") {
    commissionAmount = grossProfit > 0 ? roundMoney(grossProfit * (rate / 100)) : 0;
  } else if (params.commissionMode === "pix_pct") {
    commissionAmount = roundMoney(baseRevenue * (rate / 100));
  } else {
    commissionAmount = roundMoney(rate);
  }

  const storeNetProfit = roundMoney(grossProfit - commissionAmount);

  return {
    totalCost,
    baseRevenue,
    grossProfit,
    marginPct,
    commissionAmount,
    storeNetProfit,
  };
}

export function generateNextPcSku(existingSkus: string[]): string {
  let maxNum = 0;
  for (const sku of existingSkus) {
    const match = String(sku || "").match(/CY-PC-(\d+)/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `CY-PC-${String(maxNum + 1).padStart(3, "0")}`;
}

export function buildMarketplaceAdCopy(
  build: Pick<
    PcBuildRecord,
    | "title"
    | "sku"
    | "slug"
    | "cpu_spec"
    | "gpu_spec"
    | "motherboard_spec"
    | "ram_spec"
    | "storage_spec"
    | "psu_spec"
    | "case_spec"
    | "cooler_spec"
    | "fps_summary"
    | "runs_tags"
    | "price_pix"
  >,
  channel: "marketplace" | "olx"
): string {
  const pricing = build.price_pix > 0 ? calculateKabumPricing(build.price_pix) : null;
  const lines: string[] = [];

  lines.push(`${build.title.toUpperCase()} — PRONTA-ENTREGA EM BRAGANÇA PAULISTA`);
  lines.push("");

  if (pricing) {
    lines.push(`À vista no PIX (12% OFF): ${formatBRL(pricing.pixPrice)}`);
    lines.push(
      `No cartão: até 10x de ${formatBRL(pricing.maxInstallmentValue)} sem juros (10% OFF em 1x: ${formatBRL(pricing.credit1xPrice)})`
    );
    lines.push("");
  }

  lines.push("CONFIGURAÇÃO COMPLETA (PEÇAS NOVAS E TESTADAS):");
  if (build.cpu_spec) lines.push(`• Processador: ${build.cpu_spec}`);
  if (build.gpu_spec) lines.push(`• Placa de Vídeo: ${build.gpu_spec}`);
  if (build.motherboard_spec) lines.push(`• Placa-Mãe: ${build.motherboard_spec}`);
  if (build.ram_spec) lines.push(`• Memória RAM: ${build.ram_spec}`);
  if (build.storage_spec) lines.push(`• Armazenamento: ${build.storage_spec}`);
  if (build.psu_spec) lines.push(`• Fonte: ${build.psu_spec}`);
  if (build.case_spec) lines.push(`• Gabinete: ${build.case_spec}`);
  if (build.cooler_spec) lines.push(`• Refrigeração: ${build.cooler_spec}`);

  if (build.fps_summary) {
    lines.push("");
    lines.push(`DESEMPENHO: ${build.fps_summary}`);
  } else if (build.runs_tags && build.runs_tags.length > 0) {
    lines.push("");
    lines.push(`RODA LISO: ${build.runs_tags.join(" · ")}`);
  }

  lines.push("");
  lines.push("DIFERENCIAIS CYBER INFORMÁTICA (10 ANOS NO CENTRO DE BRAGANÇA):");
  lines.push("• Teste o PC ligado na bancada rodando jogos antes de levar");
  lines.push("• Quer trocar GPU, colocar 32GB RAM ou SSD maior? Fazemos na hora");
  lines.push("• Windows otimizado + drivers atualizados + garantia física na loja");
  lines.push("• Avaliamos seu PC ou notebook usado na troca");
  lines.push(`• Fale o código ${PCGAMER_PROMO_CODE} e ganhe otimização + instalação de até 3 jogos grátis`);
  lines.push("");
  lines.push("Endereço: Rua Coronel Teófilo Leme, 967 — Centro, Bragança Paulista/SP");

  if (channel === "olx") {
    lines.push(`Ficha completa e fotos: www.cyberinformatica.tech/pcgamer/${build.slug}`);
  } else {
    // Facebook Marketplace penaliza links clicáveis no texto; usar texto limpo
    lines.push(`Código da máquina: ${build.sku} | Chame no chat para ver fotos e agendar teste na loja!`);
  }

  return lines.join("\n");
}
