import { createClient } from "@supabase/supabase-js";

export const PCGAMER_PROMO_CODE = "CYBER-FPS";
export const PIX_DISCOUNT_PCT = 12;

// Desconto progressivo estilo Kabum sobre o preço de tabela (10x sem juros):
// PIX = 12% OFF | 1x crédito = 10% OFF -> reduzindo gradualmente até 10x sem juros (0% OFF)
export const CREDIT_DISCOUNT_BY_INSTALLMENT: Readonly<Record<number, number>> = {
  1: 10,
  2: 8,
  3: 7,
  4: 6,
  5: 5,
  6: 4,
  7: 3,
  8: 2,
  9: 1,
  10: 0,
};

export interface InstallmentOption {
  installments: number;
  discountPct: number;
  totalPrice: number;
  installmentValue: number;
}

export interface KabumPricing {
  listPrice: number;
  pixPrice: number;
  pixDiscountPct: number;
  credit1xPrice: number;
  credit1xDiscountPct: number;
  maxInstallments: number;
  maxInstallmentValue: number;
  installments: InstallmentOption[];
}

function roundBRL(val: number): number {
  return Math.round(val * 100) / 100;
}

export function calculateKabumPricing(pricePix: number): KabumPricing {
  const safePix = Math.max(0, roundBRL(pricePix));
  const listPrice = roundBRL(safePix / (1 - PIX_DISCOUNT_PCT / 100));

  const installments: InstallmentOption[] = Array.from({ length: 10 }, (_, idx) => {
    const count = idx + 1;
    const discountPct = CREDIT_DISCOUNT_BY_INSTALLMENT[count] ?? 0;
    const totalPrice =
      discountPct === 0 ? listPrice : roundBRL(listPrice * (1 - discountPct / 100));
    return {
      installments: count,
      discountPct,
      totalPrice,
      installmentValue: roundBRL(totalPrice / count),
    };
  });

  const oneX = installments[0];
  const tenX = installments[9];

  return {
    listPrice,
    pixPrice: safePix,
    pixDiscountPct: PIX_DISCOUNT_PCT,
    credit1xPrice: oneX.totalPrice,
    credit1xDiscountPct: oneX.discountPct,
    maxInstallments: 10,
    maxInstallmentValue: tenX.installmentValue,
    installments,
  };
}

export interface ShowroomPC {
  id: string;
  sku: string;
  slug: string;
  tier: "gamer" | "workstation" | "office";
  tierLabel: string;
  badge: string;
  name: string;
  subtitle: string;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  motherboard: string | null;
  psu: string | null;
  caseName: string | null;
  cooler: string | null;
  psuCase: string;
  fpsSummary: string | null;
  runsTags: string[];
  imageUrl: string | null;
  photos: string[];
  priceCash: number | null;
  priceList: number | null;
  priceInstallment: string | null;
  pricing: KabumPricing | null;
  inStockQty: number;
  whatsappOverride: string | null;
  fromErp: boolean;
}

export interface RawStockRow {
  id: string;
  internal_sku?: string | null;
  name?: string | null;
  category?: string | null;
  brand?: string | null;
  model?: string | null;
  unit_price?: number | string | null;
  current_stock?: number | string | null;
  active?: boolean | null;
  notes?: string | null;
  image_url?: string | null;
}

export interface PublicPcBuildRow {
  id: string;
  sku: string;
  slug: string;
  status: string;
  tier: string;
  title: string;
  subtitle: string | null;
  cpu_spec: string | null;
  gpu_spec: string | null;
  motherboard_spec: string | null;
  ram_spec: string | null;
  storage_spec: string | null;
  psu_spec: string | null;
  case_spec: string | null;
  cooler_spec: string | null;
  fps_summary: string | null;
  runs_tags: string[] | null;
  photos: string[] | null;
  price_pix: number | string | null;
  whatsapp_override: string | null;
}

export function slugifySku(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sanitizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function formatBRL(val: number): string {
  return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function getTierMeta(tierRaw: string): {
  tier: "gamer" | "workstation" | "office";
  tierLabel: string;
  defaultRuns: string[];
} {
  if (tierRaw === "office") {
    return {
      tier: "office",
      tierLabel: "LINHA OFFICE & ESTUDO",
      defaultRuns: ["Sistemas Comerciais", "Pacote Office", "Contabilidade", "Estudos", "2 Monitores"],
    };
  }
  if (tierRaw === "workstation") {
    return {
      tier: "workstation",
      tierLabel: "WORKSTATION & PROJETOS",
      defaultRuns: ["AutoCAD", "Revit", "SketchUp", "Lumion", "Premiere Pro", "Render 3D"],
    };
  }
  return {
    tier: "gamer",
    tierLabel: "PC GAMER PRONTA-ENTREGA",
    defaultRuns: ["CS2", "Valorant", "Warzone", "GTA V / FiveM", "Fortnite"],
  };
}

export function parsePublicPcBuildToShowroom(row: PublicPcBuildRow): ShowroomPC {
  const { tier, tierLabel, defaultRuns } = getTierMeta(row.tier);
  const pricePix = row.price_pix ? Number(row.price_pix) : null;
  const pricing = pricePix && pricePix > 0 ? calculateKabumPricing(pricePix) : null;
  const photos = Array.isArray(row.photos) ? row.photos.filter(Boolean) : [];
  const psu = row.psu_spec?.trim() || null;
  const caseName = row.case_spec?.trim() || null;
  const cooler = row.cooler_spec?.trim() || null;
  const psuCase =
    [psu, caseName].filter(Boolean).join(" + ") ||
    "Fonte 80 Plus Certificada + Gabinete Ventilado";
  const isPublished = row.status === "published";

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug || slugifySku(row.sku),
    tier,
    tierLabel,
    badge: isPublished ? "DISPONÍVEL NA BANCADA" : "VENDIDO",
    name: row.title,
    subtitle:
      row.subtitle?.trim() ||
      "Máquina montada, testada na bancada e pronta para retirada hoje na loja física.",
    cpu: row.cpu_spec?.trim() || "Processador AMD Ryzen / Intel Core",
    gpu: row.gpu_spec?.trim() || "Consulte configuração gráfica",
    ram: row.ram_spec?.trim() || "16GB / 32GB Dual-Channel",
    storage: row.storage_spec?.trim() || "SSD NVMe M.2 Alta Velocidade",
    motherboard: row.motherboard_spec?.trim() || null,
    psu,
    caseName,
    cooler,
    psuCase,
    fpsSummary: row.fps_summary?.trim() || null,
    runsTags:
      Array.isArray(row.runs_tags) && row.runs_tags.length > 0 ? row.runs_tags : defaultRuns,
    imageUrl: photos[0] || null,
    photos,
    priceCash: pricePix,
    priceList: pricing ? pricing.listPrice : null,
    priceInstallment: pricing
      ? `ou em até 10x de ${formatBRL(pricing.maxInstallmentValue)} sem juros`
      : "Consulte condição com 12% OFF no PIX ou em até 10x sem juros",
    pricing,
    inStockQty: isPublished ? 1 : 0,
    whatsappOverride: sanitizePhone(row.whatsapp_override),
    fromErp: true,
  };
}

export function parseErpStockToShowroom(item: RawStockRow): ShowroomPC {
  const rawNotes = String(item.notes || "");
  const extractField = (key: string, fallback: string) => {
    const regex = new RegExp(`(?:^|[\\n|])\\s*${key}\\s*:\\s*([^\\n|]+)`, "i");
    const match = rawNotes.match(regex);
    return match ? match[1].trim() : fallback;
  };

  const nameLower = `${item.name || ""} ${item.model || ""} ${rawNotes}`.toLowerCase();
  let tierKey = "gamer";
  if (
    nameLower.includes("office") ||
    nameLower.includes("escrit") ||
    nameLower.includes("estudo")
  ) {
    tierKey = "office";
  } else if (
    nameLower.includes("workstation") ||
    nameLower.includes("render") ||
    nameLower.includes("arquitetura")
  ) {
    tierKey = "workstation";
  }
  const { tier, tierLabel, defaultRuns } = getTierMeta(tierKey);

  const rawRuns = extractField("Roda", "");
  const runsTags = rawRuns
    ? rawRuns
        .split(/[,·/]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : defaultRuns;

  const extractedPhoto = extractField("Foto", "");
  const coverPhoto = extractedPhoto || item.image_url || null;
  const unitPrice = item.unit_price ? Number(item.unit_price) : null;
  const pricing = unitPrice && unitPrice > 0 ? calculateKabumPricing(unitPrice) : null;
  const defaultInstallment = pricing
    ? `ou em até 10x de ${formatBRL(pricing.maxInstallmentValue)} sem juros`
    : "Consulte condição com 12% OFF no PIX ou em até 10x sem juros";

  const sku = (item.internal_sku || "").trim() || `CYB-${item.id.slice(0, 6).toUpperCase()}`;
  const slug = slugifySku(item.internal_sku || `${item.name || "pc"}-${item.id.slice(0, 6)}`);
  const motherboard = extractField("Placa-mãe", extractField("Placa-mae", "")) || null;
  const psu = extractField("Fonte", "") || null;
  const caseName = extractField("Gabinete", "") || null;
  const cooler = extractField("Cooler", "") || null;
  const psuCase =
    [psu, caseName].filter(Boolean).join(" + ") ||
    "Fonte 80 Plus Certificada + Gabinete Ventilado";
  const fpsSummary = extractField("FPS", "") || null;
  const whatsappOverride = sanitizePhone(extractField("WhatsApp", ""));
  const stockQty = Number(item.current_stock || 0);

  return {
    id: item.id,
    sku,
    slug,
    tier,
    tierLabel,
    badge: stockQty > 0 ? "DISPONÍVEL NA BANCADA" : "SOB ENCOMENDA",
    name: String(item.name || "Computador Montado Cyber"),
    subtitle: extractField(
      "Resumo",
      item.model || "Máquina montada, testada em bancada e pronta para retirada na loja física."
    ),
    cpu: extractField(
      "CPU",
      extractField("Processador", item.brand || "Processador AMD Ryzen / Intel Core")
    ),
    gpu: extractField(
      "GPU",
      extractField("Placa de Vídeo", extractField("Placa de Video", "Consulte configuração gráfica"))
    ),
    ram: extractField(
      "RAM",
      extractField("Memória", extractField("Memoria", "16GB / 32GB Dual-Channel"))
    ),
    storage: extractField("SSD", extractField("Armazenamento", "SSD NVMe M.2 Alta Velocidade")),
    motherboard,
    psu,
    caseName,
    cooler,
    psuCase,
    fpsSummary,
    runsTags,
    imageUrl: coverPhoto,
    photos: coverPhoto ? [coverPhoto] : [],
    priceCash: unitPrice,
    priceList: pricing ? pricing.listPrice : null,
    priceInstallment: extractField("Parcelamento", defaultInstallment),
    pricing,
    inStockQty: Math.max(0, stockQty),
    whatsappOverride,
    fromErp: true,
  };
}

export function buildPcGamerWhatsAppMessage(params: {
  pc?: Pick<ShowroomPC, "name" | "sku" | "cpu" | "gpu" | "ram" | "storage" | "priceCash">;
  customNote?: string;
  upgrades?: string[];
  pagePath?: string;
  promoCode?: string;
}): string {
  const code = params.promoCode || PCGAMER_PROMO_CODE;
  const page = params.pagePath || "/pcgamer";

  if (params.pc) {
    const lines = [
      `Olá! Vi o *${params.pc.name}* (${params.pc.sku}) em cyberinformatica.tech${page}:`,
      `• CPU: ${params.pc.cpu}`,
      `• GPU: ${params.pc.gpu}`,
      `• RAM: ${params.pc.ram}`,
      `• SSD: ${params.pc.storage}`,
    ];
    if (params.pc.priceCash) {
      lines.push(`• Valor PIX (12% OFF): ${formatBRL(params.pc.priceCash)}`);
    }
    if (params.upgrades && params.upgrades.length > 0) {
      lines.push(`• Gostaria de cotar também: ${params.upgrades.join(", ")}`);
    }
    if (params.customNote) {
      lines.push(`• Observação: ${params.customNote}`);
    }
    lines.push("");
    lines.push(`Código da página: ${code} (otimização + 3 jogos grátis)`);
    lines.push("Ainda está disponível para testar na loja?");
    return lines.join("\n");
  }

  const lines = [
    `Olá! Vim pela página cyberinformatica.tech${page} e quero montar/personalizar um PC Gamer na Cyber Informática.`,
  ];
  if (params.upgrades && params.upgrades.length > 0) {
    lines.push(`• Interesses: ${params.upgrades.join(", ")}`);
  }
  if (params.customNote) {
    lines.push(`• Detalhes: ${params.customNote}`);
  }
  lines.push(`Código da página: ${code} (otimização + 3 jogos grátis)`);
  return lines.join("\n");
}

function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_CRM_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_CRM_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_CRM_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getShowroomPCs(options?: { includeOutOfStock?: boolean }): Promise<{
  pcs: ShowroomPC[];
  source: "pc_builds_live" | "erp_live" | "erp_empty";
}> {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) return { pcs: [], source: "erp_empty" };

    // 1. Fonte primária: tabela isolada pc_builds via RPC pública segura (sem expor custos/seriais)
    const { data: buildRows, error: buildErr } = await supabase.rpc("get_public_pc_builds");
    if (!buildErr && Array.isArray(buildRows) && buildRows.length > 0) {
      const parsed = (buildRows as PublicPcBuildRow[]).map(parsePublicPcBuildToShowroom);
      const filtered = options?.includeOutOfStock
        ? parsed
        : parsed.filter((p) => p.inStockQty > 0);
      return { pcs: filtered, source: "pc_builds_live" };
    }

    // 2. Fallback legado: stock_items (caso ainda existam PCs cadastrados no estoque antigo)
    let query = supabase
      .from("stock_items")
      .select("*")
      .eq("active", true)
      .or(
        "category.ilike.%PC Pronta-Entrega%,category.ilike.%Showroom%,category.ilike.%Computador Montado%,category.ilike.%PC Gamer%"
      )
      .order("created_at", { ascending: false })
      .limit(24);

    if (!options?.includeOutOfStock) {
      query = query.gt("current_stock", 0);
    }

    const { data: items, error } = await query;

    if (!error && items && items.length > 0) {
      const erpPcs = (items as RawStockRow[]).map(parseErpStockToShowroom);
      return { pcs: erpPcs, source: "erp_live" };
    }
  } catch (err) {
    console.warn("Aviso ao consultar showroom/pcgamer:", err);
  }

  return { pcs: [], source: "erp_empty" };
}

export async function getShowroomPCBySlug(rawSlug: string): Promise<ShowroomPC | null> {
  const target = slugifySku(decodeURIComponent(rawSlug || ""));
  if (!target) return null;

  const { pcs } = await getShowroomPCs({ includeOutOfStock: true });
  return (
    pcs.find(
      (pc) =>
        pc.slug === target ||
        slugifySku(pc.sku) === target ||
        pc.id.toLowerCase() === rawSlug.toLowerCase()
    ) || null
  );
}
