"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Rocket,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { createCRMBrowserClient } from "@/app/admin/lib/supabase/client";
import {
  buildMarketplaceAdCopy,
  computeBuildFinancials,
  createEmptyParts,
  generateNextPcSku,
  sumPartsCost,
  type CommissionMode,
  type PcBuildPart,
  type PcBuildRecord,
  type PcBuildStatus,
  type PcBuildTier,
} from "@/lib/pcBuilds";
import { calculateKabumPricing, formatBRL, slugifySku } from "@/lib/showroom";

interface Props {
  build: PcBuildRecord | null;
  existingSkus: string[];
  onClose: () => void;
  onSaved: (saved: PcBuildRecord) => void;
  onDeleted?: (id: string) => void;
}

const STATUS_OPTIONS: Array<{ value: PcBuildStatus; label: string }> = [
  { value: "recipe", label: "📝 Receita (Recomendar)" },
  { value: "buying", label: "🛒 Comprando Peças" },
  { value: "building", label: "🔧 Em Montagem / Fotos" },
  { value: "published", label: "🟢 No Ar (/pcgamer)" },
  { value: "sold", label: "💰 Vendido" },
];

async function compressImageToBlob(file: File, maxDim = 1600, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else resolve(file);
        },
        "image/webp",
        quality
      );
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objUrl);
      reject(err);
    };
    img.src = objUrl;
  });
}

export default function PcBuildEditorModal({
  build,
  existingSkus,
  onClose,
  onSaved,
  onDeleted,
}: Props) {
  const isEditing = Boolean(build);
  const [tab, setTab] = useState<"parts" | "vitrine" | "sale">("parts");

  const defaultSku = build?.sku || generateNextPcSku(existingSkus);
  const [sku, setSku] = useState(defaultSku);
  const [status, setStatus] = useState<PcBuildStatus>(build?.status || "recipe");
  const [tier, setTier] = useState<PcBuildTier>(build?.tier || "gamer");
  const [title, setTitle] = useState(build?.title || "PC Gamer Pronta-Entrega");
  const [subtitle, setSubtitle] = useState(
    build?.subtitle || "Máquina montada, testada na bancada e pronta para retirada hoje no Centro."
  );

  // Peças estruturadas (BOM)
  const [parts, setParts] = useState<PcBuildPart[]>(() =>
    build?.parts && Array.isArray(build.parts) && build.parts.length > 0
      ? build.parts
      : createEmptyParts()
  );
  const [extraCost, setExtraCost] = useState<number>(Number(build?.extra_cost || 0));

  // Specs públicas (auto-preenchíveis a partir do BOM)
  const [cpuSpec, setCpuSpec] = useState(build?.cpu_spec || "");
  const [gpuSpec, setGpuSpec] = useState(build?.gpu_spec || "");
  const [motherboardSpec, setMotherboardSpec] = useState(build?.motherboard_spec || "");
  const [ramSpec, setRamSpec] = useState(build?.ram_spec || "");
  const [storageSpec, setStorageSpec] = useState(build?.storage_spec || "");
  const [psuSpec, setPsuSpec] = useState(build?.psu_spec || "");
  const [caseSpec, setCaseSpec] = useState(build?.case_spec || "");
  const [coolerSpec, setCoolerSpec] = useState(build?.cooler_spec || "");
  const [fpsSummary, setFpsSummary] = useState(build?.fps_summary || "");
  const [runsText, setRunsText] = useState(
    (build?.runs_tags && build.runs_tags.length > 0
      ? build.runs_tags
      : ["CS2", "Valorant", "GTA V / RP", "Fortnite", "Warzone"]
    ).join(", ")
  );
  const [whatsappOverride, setWhatsappOverride] = useState(build?.whatsapp_override || "");
  const [notes, setNotes] = useState(build?.notes || "");

  // Fotos
  const [photos, setPhotos] = useState<string[]>(build?.photos || []);
  const [serialsPhoto, setSerialsPhoto] = useState<string>(build?.serials_photo || "");
  const [manualPhotoUrl, setManualPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  // Financeiro & Parceria
  const [pricePix, setPricePix] = useState<number>(Number(build?.price_pix || 0));
  const [commissionMode, setCommissionMode] = useState<CommissionMode>(
    build?.commission_mode || "profit_pct"
  );
  const [commissionRate, setCommissionRate] = useState<number>(
    Number(build?.commission_rate ?? 20)
  );

  // Venda & Acerto
  const [soldPaymentMethod, setSoldPaymentMethod] = useState(
    build?.sold_payment_method || "pix"
  );
  const [soldBuyerName, setSoldBuyerName] = useState(build?.sold_buyer_name || "");
  const [soldGrossAmount, setSoldGrossAmount] = useState<number>(
    Number(build?.sold_gross_amount ?? build?.price_pix ?? 0)
  );
  const [soldNetAmount, setSoldNetAmount] = useState<number>(
    Number(build?.sold_net_amount ?? build?.price_pix ?? 0)
  );
  const [commissionPaid, setCommissionPaid] = useState<boolean>(
    Boolean(build?.commission_paid)
  );
  const [marketplacePaused, setMarketplacePaused] = useState<boolean>(
    Boolean(build?.marketplace_paused)
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const serialsInputRef = useRef<HTMLInputElement>(null);

  const totalCost = sumPartsCost(parts, extraCost);
  const pricing = pricePix > 0 ? calculateKabumPricing(pricePix) : null;
  const financials = computeBuildFinancials({
    totalCost,
    pricePix,
    soldNetAmount: status === "sold" ? soldNetAmount : null,
    commissionMode,
    commissionRate,
  });

  // Upload para Supabase Storage (bucket pcgamer-photos)
  async function uploadFiles(files: FileList | File[], target: "gallery" | "serials" = "gallery") {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      const supabase = createCRMBrowserClient();
      const uploadedUrls: string[] = [];
      const safeSku = slugifySku(sku || "pc");

      for (const file of imageFiles) {
        const compressed = await compressImageToBlob(file);
        const ext = compressed.type === "image/webp" ? "webp" : "jpg";
        const fileName = `${safeSku}/${target}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;

        const { error: upErr } = await supabase.storage
          .from("pcgamer-photos")
          .upload(fileName, compressed, {
            contentType: compressed.type || "image/webp",
            upsert: false,
          });

        if (upErr) throw upErr;

        const { data: pub } = supabase.storage.from("pcgamer-photos").getPublicUrl(fileName);
        if (pub?.publicUrl) {
          uploadedUrls.push(pub.publicUrl);
        }
      }

      if (target === "serials" && uploadedUrls[0]) {
        setSerialsPhoto(uploadedUrls[0]);
      } else if (uploadedUrls.length > 0) {
        setPhotos((prev) => [...prev, ...uploadedUrls]);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao enviar foto pro Storage.";
      setError(`Falha no upload: ${msg}`);
    } finally {
      setUploading(false);
    }
  }

  // Suporte global a Ctrl+V na aba de Fotos/Vitrine (colar direto do WhatsApp Web!)
  useEffect(() => {
    if (tab !== "vitrine") return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.kind === "file" && it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) pastedFiles.push(f);
        }
      }
      if (pastedFiles.length > 0) {
        e.preventDefault();
        void uploadFiles(pastedFiles, "gallery");
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, sku]);

  function updatePart(index: number, patch: Partial<PcBuildPart>) {
    setParts((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }

  function syncSpecsFromParts() {
    const bySlot = new Map(parts.map((p) => [p.slot, p.name.trim()]));
    if (bySlot.get("cpu")) setCpuSpec(bySlot.get("cpu")!);
    if (bySlot.get("gpu")) setGpuSpec(bySlot.get("gpu")!);
    if (bySlot.get("motherboard")) setMotherboardSpec(bySlot.get("motherboard")!);
    if (bySlot.get("ram")) setRamSpec(bySlot.get("ram")!);
    if (bySlot.get("storage")) setStorageSpec(bySlot.get("storage")!);
    if (bySlot.get("psu")) setPsuSpec(bySlot.get("psu")!);
    if (bySlot.get("case")) setCaseSpec(bySlot.get("case")!);
    if (bySlot.get("cooler")) setCoolerSpec(bySlot.get("cooler")!);
  }

  function handlePaymentMethodPreset(method: string) {
    setSoldPaymentMethod(method);
    if (!pricing) return;
    if (method === "pix") {
      setSoldGrossAmount(pricing.pixPrice);
      setSoldNetAmount(pricing.pixPrice);
    } else if (method === "credit_1x") {
      setSoldGrossAmount(pricing.credit1xPrice);
      setSoldNetAmount(pricing.pixPrice);
    } else if (method === "credit_10x") {
      setSoldGrossAmount(pricing.listPrice);
      setSoldNetAmount(pricing.pixPrice);
    }
  }

  async function persistBuild(overrideStatus?: PcBuildStatus) {
    setError(null);
    const finalStatus = overrideStatus || status;
    const cleanSku = sku.trim().toUpperCase();
    const cleanSlug = slugifySku(cleanSku || title);

    if (!cleanSku) {
      setError("Informe o código SKU (ex: CY-PC-001).");
      return;
    }
    if (!title.trim()) {
      setError("Informe o título da máquina.");
      return;
    }

    // Garante que specs vazias herdem do BOM automaticamente antes de salvar
    const bySlot = new Map(parts.map((p) => [p.slot, p.name.trim()]));
    const finalCpu = cpuSpec.trim() || bySlot.get("cpu") || "";
    const finalGpu = gpuSpec.trim() || bySlot.get("gpu") || "";
    const finalMobo = motherboardSpec.trim() || bySlot.get("motherboard") || null;
    const finalRam = ramSpec.trim() || bySlot.get("ram") || "";
    const finalStorage = storageSpec.trim() || bySlot.get("storage") || "";
    const finalPsu = psuSpec.trim() || bySlot.get("psu") || "";
    const finalCase = caseSpec.trim() || bySlot.get("case") || "";
    const finalCooler = coolerSpec.trim() || bySlot.get("cooler") || null;

    const effectiveNet =
      finalStatus === "sold"
        ? soldNetAmount > 0
          ? soldNetAmount
          : pricePix
        : null;

    const fin = computeBuildFinancials({
      totalCost,
      pricePix,
      soldNetAmount: effectiveNet,
      commissionMode,
      commissionRate,
    });

    const runsTags = runsText
      .split(/[,·/]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      sku: cleanSku,
      slug: cleanSlug,
      status: finalStatus,
      tier,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      cpu_spec: finalCpu,
      gpu_spec: finalGpu,
      motherboard_spec: finalMobo,
      ram_spec: finalRam,
      storage_spec: finalStorage,
      psu_spec: finalPsu,
      case_spec: finalCase,
      cooler_spec: finalCooler,
      fps_summary: fpsSummary.trim() || null,
      runs_tags: runsTags,
      photos,
      whatsapp_override: whatsappOverride.trim() || null,
      parts,
      serials_photo: serialsPhoto || null,
      extra_cost: Number(extraCost) || 0,
      total_cost: totalCost,
      price_pix: Number(pricePix) || 0,
      notes: notes.trim() || null,
      commission_mode: commissionMode,
      commission_rate: Number(commissionRate) || 0,
      sold_at: finalStatus === "sold" ? build?.sold_at || new Date().toISOString() : null,
      sold_payment_method: finalStatus === "sold" ? soldPaymentMethod : null,
      sold_gross_amount:
        finalStatus === "sold" ? (soldGrossAmount > 0 ? soldGrossAmount : pricePix) : null,
      sold_net_amount: effectiveNet,
      sold_buyer_name: finalStatus === "sold" ? soldBuyerName.trim() || null : null,
      commission_amount: finalStatus === "sold" ? fin.commissionAmount : null,
      commission_paid: finalStatus === "sold" ? commissionPaid : false,
      commission_paid_at:
        finalStatus === "sold" && commissionPaid
          ? build?.commission_paid_at || new Date().toISOString()
          : null,
      marketplace_paused: finalStatus === "sold" ? marketplacePaused : false,
    };

    setSaving(true);
    try {
      const supabase = createCRMBrowserClient();
      const query = isEditing && build
        ? supabase.from("pc_builds").update(payload).eq("id", build.id).select("*").single()
        : supabase.from("pc_builds").insert(payload).select("*").single();

      const { data, error: saveErr } = await query;
      if (saveErr) throw saveErr;

      // Revalida vitrine pública /pcgamer na hora (sem esperar cache)
      fetch("/api/admin/pcgamer/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleanSlug }),
      }).catch(() => {});

      onSaved(data as unknown as PcBuildRecord);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro ao salvar PC Build.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!build || !onDeleted) return;
    if (!window.confirm(`Excluir permanentemente a build ${build.sku} (${build.title})?`)) {
      return;
    }
    setSaving(true);
    try {
      const supabase = createCRMBrowserClient();
      const { error: delErr } = await supabase.from("pc_builds").delete().eq("id", build.id);
      if (delErr) throw delErr;
      fetch("/api/admin/pcgamer/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: build.slug }),
      }).catch(() => {});
      onDeleted(build.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao excluir.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyAd(channel: "marketplace" | "olx") {
    const bySlot = new Map(parts.map((p) => [p.slot, p.name.trim()]));
    const text = buildMarketplaceAdCopy(
      {
        title,
        sku,
        slug: slugifySku(sku || title),
        cpu_spec: cpuSpec || bySlot.get("cpu") || "",
        gpu_spec: gpuSpec || bySlot.get("gpu") || "",
        motherboard_spec: motherboardSpec || bySlot.get("motherboard") || null,
        ram_spec: ramSpec || bySlot.get("ram") || "",
        storage_spec: storageSpec || bySlot.get("storage") || "",
        psu_spec: psuSpec || bySlot.get("psu") || "",
        case_spec: caseSpec || bySlot.get("case") || "",
        cooler_spec: coolerSpec || bySlot.get("cooler") || null,
        fps_summary: fpsSummary || null,
        runs_tags: runsText.split(/[,·/]/).map((s) => s.trim()).filter(Boolean),
        price_pix: pricePix,
      },
      channel
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedChannel(channel);
      setTimeout(() => setCopiedChannel(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const boughtCount = parts.filter((p) => p.name.trim() && p.bought).length;
  const crateCount = parts.filter((p) => p.name.trim() && p.in_crate).length;
  const filledCount = parts.filter((p) => p.name.trim()).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border-2 border-zinc-950 w-full max-w-5xl max-h-[94vh] flex flex-col shadow-2xl">
        {/* Topo */}
        <div className="bg-zinc-950 text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              PARCERIA PC GAMER · ISOLADO DO DRE DA LOJA
            </div>
            <h2 className="text-base sm:text-lg font-extrabold truncate">
              {isEditing ? `${sku} — ${title}` : `Nova Build (${sku})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 border border-zinc-700 hover:bg-zinc-800 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Abas */}
        <div className="grid grid-cols-3 border-b-2 border-zinc-950 bg-zinc-100 font-mono text-xs font-bold uppercase shrink-0">
          {[
            { id: "parts" as const, label: `1. Peças & Compras (${crateCount}/${filledCount || 8})` },
            { id: "vitrine" as const, label: `2. Fotos (${photos.length}) & Vitrine` },
            { id: "sale" as const, label: "3. Venda & Comissão" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (t.id === "vitrine") syncSpecsFromParts();
                setTab(t.id);
              }}
              className={`py-3 px-2 sm:px-4 text-center transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-zinc-950 text-white"
                  : "text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Conteúdo rolável */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="border-2 border-red-600 bg-red-50 text-red-800 p-3 text-xs font-mono font-bold">
              {error}
            </div>
          )}

          {/* Barra fixa de resumo (SKU, Status, Custo, PIX, Comissão) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 border-2 border-zinc-950 bg-zinc-50 font-mono text-xs">
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase">SKU</span>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                className="w-full font-bold text-zinc-950 bg-white border border-zinc-300 px-2 py-1 mt-0.5"
              />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase">STATUS</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PcBuildStatus)}
                className="w-full font-bold text-zinc-950 bg-white border border-zinc-300 px-1.5 py-1 mt-0.5"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase">CUSTO REAL (CMV)</span>
              <strong className="text-sm text-zinc-950 block mt-1">{formatBRL(totalCost)}</strong>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 block uppercase">PREÇO PIX (12% OFF)</span>
              <strong className="text-sm text-zinc-950 block mt-1">{formatBRL(pricePix)}</strong>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[10px] text-zinc-500 block uppercase">
                LUCRO / COMISSÃO
              </span>
              <strong className="text-sm text-emerald-700 block mt-1">
                {formatBRL(financials.grossProfit)} ·{" "}
                <span className="text-zinc-950">{formatBRL(financials.commissionAmount)}</span>
              </strong>
            </div>
          </div>

          {/* =============================================================== */}
          {/* ABA 1: PEÇAS & COMPRAS (RECEITA / BOM)                          */}
          {/* =============================================================== */}
          {tab === "parts" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-mono text-[11px] font-bold uppercase text-zinc-600 block mb-1">
                    Nome / Título do PC na Vitrine
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: PC Gamer Cyclone RTX 4060"
                    className="w-full border border-zinc-400 px-3 py-2 text-sm font-bold text-zinc-950"
                  />
                </div>
                <div>
                  <label className="font-mono text-[11px] font-bold uppercase text-zinc-600 block mb-1">
                    Categoria
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as PcBuildTier)}
                    className="w-full border border-zinc-400 px-3 py-2 text-sm font-bold text-zinc-950 bg-white"
                  >
                    <option value="gamer">PC Gamer</option>
                    <option value="workstation">Workstation & Render</option>
                    <option value="office">Office & Estudo</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <p className="text-xs text-zinc-600">
                  Preencha as peças com os links de oferta para o Felipe comprar e tique conforme
                  chegarem na Caixa-Berço ({boughtCount}/{filledCount} compradas · {crateCount}/
                  {filledCount} na caixa).
                </p>
                <button
                  type="button"
                  onClick={syncSpecsFromParts}
                  className="px-3 py-1.5 border border-zinc-900 bg-zinc-100 hover:bg-zinc-200 font-mono text-[11px] font-bold uppercase cursor-pointer"
                >
                  ⚡ Atualizar Ficha Pública das Peças
                </button>
              </div>

              <div className="border border-zinc-300 divide-y divide-zinc-200">
                {parts.map((part, idx) => (
                  <div key={part.slot} className="p-3 bg-white hover:bg-zinc-50/70 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-black uppercase text-zinc-900">
                        {part.label}
                      </span>
                      <div className="flex items-center gap-3 text-[11px] font-mono">
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={part.bought}
                            onChange={(e) => updatePart(idx, { bought: e.target.checked })}
                          />
                          <span>Comprada</span>
                        </label>
                        <label className="inline-flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={part.in_crate}
                            onChange={(e) => updatePart(idx, { in_crate: e.target.checked })}
                          />
                          <span>Na Caixa</span>
                        </label>
                        {part.url && (
                          <a
                            href={part.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-zinc-950 font-bold underline"
                          >
                            <span>Abrir Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                      <input
                        value={part.name}
                        onChange={(e) => updatePart(idx, { name: e.target.value })}
                        placeholder={`Modelo ${part.label}`}
                        className="sm:col-span-4 border border-zinc-300 px-2.5 py-1.5 font-semibold text-zinc-950"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={part.cost || ""}
                        onChange={(e) => updatePart(idx, { cost: Number(e.target.value) || 0 })}
                        placeholder="Custo R$"
                        className="sm:col-span-2 border border-zinc-300 px-2.5 py-1.5 font-mono"
                      />
                      <input
                        value={part.supplier || ""}
                        onChange={(e) => updatePart(idx, { supplier: e.target.value })}
                        placeholder="Loja (Kabum, Terabyte...)"
                        className="sm:col-span-2 border border-zinc-300 px-2.5 py-1.5"
                      />
                      <input
                        value={part.url || ""}
                        onChange={(e) => updatePart(idx, { url: e.target.value })}
                        placeholder="Link Principal da Oferta"
                        className="sm:col-span-2 border border-zinc-300 px-2.5 py-1.5"
                      />
                      <input
                        value={part.serial || ""}
                        onChange={(e) => updatePart(idx, { serial: e.target.value })}
                        placeholder="Serial (S/N p/ RMA)"
                        className="sm:col-span-2 border border-zinc-300 px-2.5 py-1.5 font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="font-mono text-[11px] font-bold uppercase text-zinc-600 block mb-1">
                    Fretes / Extras (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={extraCost || ""}
                    onChange={(e) => setExtraCost(Number(e.target.value) || 0)}
                    className="w-full border border-zinc-400 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="font-mono text-[11px] font-bold uppercase text-zinc-600 block mb-1">
                    Preço de Venda PIX — 12% OFF (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={pricePix || ""}
                    onChange={(e) => setPricePix(Number(e.target.value) || 0)}
                    className="w-full border-2 border-zinc-950 px-3 py-2 font-mono text-sm font-black"
                  />
                </div>
                <div>
                  <label className="font-mono text-[11px] font-bold uppercase text-zinc-600 block mb-1">
                    Foto Mosaico de Seriais (Privada / RMA)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={serialsInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) void uploadFiles(e.target.files, "serials");
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => serialsInputRef.current?.click()}
                      className="flex-1 border border-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3 py-2 font-mono text-xs font-bold uppercase cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{serialsPhoto ? "Trocar Foto Seriais" : "Subir Foto Seriais"}</span>
                    </button>
                    {serialsPhoto && (
                      <a
                        href={serialsPhoto}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-2 border border-zinc-400 text-xs font-mono underline"
                      >
                        Ver
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* ABA 2: FOTOS (CTRL+V / DRAG & DROP) & VITRINE /PCGAMER          */}
          {/* =============================================================== */}
          {tab === "vitrine" && (
            <div className="space-y-5">
              {/* Uploader Multi-Foto com Ctrl+V e Drag & Drop */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files) void uploadFiles(e.dataTransfer.files, "gallery");
                }}
                className="border-2 border-dashed border-zinc-950 bg-zinc-50 p-5 text-center space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) void uploadFiles(e.target.files, "gallery");
                  }}
                />
                <div className="flex flex-col items-center gap-1">
                  <ImagePlus className="w-7 h-7 text-zinc-900" />
                  <p className="text-sm font-extrabold text-zinc-950">
                    Arraste as fotos aqui, dê <kbd className="px-1.5 py-0.5 bg-zinc-950 text-white font-mono text-xs">Ctrl+V</kbd> direto do WhatsApp Web ou selecione arquivos
                  </p>
                  <p className="text-xs text-zinc-600">
                    Compressão automática para WebP nítido (~150KB). A 1ª foto é a Capa da vitrine `/pcgamer`.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-zinc-950 hover:bg-zinc-800 text-white font-mono text-xs font-bold uppercase px-4 py-2.5 cursor-pointer disabled:opacity-50"
                  >
                    {uploading ? "Enviando e comprimindo..." : "Selecionar Fotos / Câmera"}
                  </button>

                  <div className="flex items-center gap-1">
                    <input
                      value={manualPhotoUrl}
                      onChange={(e) => setManualPhotoUrl(e.target.value)}
                      placeholder="Ou colar URL https://..."
                      className="border border-zinc-400 bg-white px-2.5 py-2 text-xs w-48 sm:w-56"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (manualPhotoUrl.trim()) {
                          setPhotos((prev) => [...prev, manualPhotoUrl.trim()]);
                          setManualPhotoUrl("");
                        }
                      }}
                      className="border border-zinc-900 bg-white hover:bg-zinc-100 px-3 py-2 font-mono text-xs font-bold uppercase cursor-pointer"
                    >
                      + URL
                    </button>
                  </div>
                </div>
              </div>

              {/* Galeria atual */}
              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className={`border-2 ${
                        idx === 0 ? "border-zinc-950" : "border-zinc-300"
                      } bg-zinc-950 overflow-hidden flex flex-col`}
                    >
                      <div className="relative aspect-[16/10] bg-zinc-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-white text-black font-mono text-[10px] font-black uppercase px-1.5 py-0.5">
                            CAPA
                          </span>
                        )}
                      </div>
                      <div className="bg-white p-1.5 flex items-center justify-between gap-1 text-[10px] font-mono">
                        {idx > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) => [
                                prev[idx],
                                ...prev.filter((_, i) => i !== idx),
                              ])
                            }
                            className="inline-flex items-center gap-1 text-zinc-700 hover:text-black font-bold cursor-pointer"
                          >
                            <Star className="w-3 h-3" />
                            <span>Capa</span>
                          </button>
                        ) : (
                          <span className="font-bold text-zinc-500">Foto 1</span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-600 hover:text-red-800 cursor-pointer"
                          aria-label="Remover foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Campos da Vitrine Pública */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Resumo / Subtítulo na Vitrine
                  </label>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Processador (CPU)
                  </label>
                  <input
                    value={cpuSpec}
                    onChange={(e) => setCpuSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Placa de Vídeo (GPU)
                  </label>
                  <input
                    value={gpuSpec}
                    onChange={(e) => setGpuSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2 font-bold"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Placa-Mãe
                  </label>
                  <input
                    value={motherboardSpec}
                    onChange={(e) => setMotherboardSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Memória RAM
                  </label>
                  <input
                    value={ramSpec}
                    onChange={(e) => setRamSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Armazenamento (SSD)
                  </label>
                  <input
                    value={storageSpec}
                    onChange={(e) => setStorageSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Fonte
                  </label>
                  <input
                    value={psuSpec}
                    onChange={(e) => setPsuSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Gabinete
                  </label>
                  <input
                    value={caseSpec}
                    onChange={(e) => setCaseSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Cooler / Fans
                  </label>
                  <input
                    value={coolerSpec}
                    onChange={(e) => setCoolerSpec(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Resumo de FPS (Ex: CS2 280+ FPS · GTA RP 120+ FPS)
                  </label>
                  <input
                    value={fpsSummary}
                    onChange={(e) => setFpsSummary(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    Tags de Jogos (separadas por vírgula)
                  </label>
                  <input
                    value={runsText}
                    onChange={(e) => setRunsText(e.target.value)}
                    className="w-full border border-zinc-300 px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                    WhatsApp Override (Opcional — vazio usa o WhatsApp oficial da loja)
                  </label>
                  <input
                    value={whatsappOverride}
                    onChange={(e) => setWhatsappOverride(e.target.value)}
                    placeholder="Ex: 5511999999999"
                    className="w-full border border-zinc-300 px-3 py-2 font-mono"
                  />
                </div>
              </div>

              {/* Preview Tabela Kabum + Kit 1-Clique Marketplace/OLX */}
              {pricing && (
                <div className="border-2 border-zinc-950 bg-zinc-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs space-y-1">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">
                      PRECIFICAÇÃO AUTOMÁTICA NA VITRINE (ESTILO KABUM)
                    </div>
                    <div className="font-mono">
                      <span className="line-through text-zinc-400 mr-2">
                        De {formatBRL(pricing.listPrice)}
                      </span>
                      <strong className="text-base text-zinc-950">
                        {formatBRL(pricing.pixPrice)} PIX (12% OFF)
                      </strong>
                    </div>
                    <div className="text-zinc-700">
                      1x Cartão (10% OFF): <strong>{formatBRL(pricing.credit1xPrice)}</strong> ·
                      10x sem juros: <strong>10x de {formatBRL(pricing.maxInstallmentValue)}</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyAd("marketplace")}
                      className="border border-zinc-950 bg-white hover:bg-zinc-100 px-3 py-2 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedChannel === "marketplace" ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copiar Marketplace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyAd("olx")}
                      className="border border-zinc-950 bg-white hover:bg-zinc-100 px-3 py-2 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedChannel === "olx" ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copiar OLX</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* ABA 3: VENDA & COMISSÃO DA PARCERIA (CADERNINHO ISOLADO)        */}
          {/* =============================================================== */}
          {tab === "sale" && (
            <div className="space-y-5">
              <div className="border-2 border-zinc-950 p-4 bg-zinc-50 space-y-3">
                <div className="font-mono text-xs font-black uppercase text-zinc-950">
                  Regra de Comissão desta Build
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      Modelo de Cálculo
                    </label>
                    <select
                      value={commissionMode}
                      onChange={(e) => {
                        const m = e.target.value as CommissionMode;
                        setCommissionMode(m);
                        if (m === "profit_pct") setCommissionRate(20);
                        if (m === "pix_pct") setCommissionRate(5);
                      }}
                      className="w-full border border-zinc-400 bg-white px-3 py-2 font-bold"
                    >
                      <option value="profit_pct">% sobre Lucro Bruto Real (Rec: 20%)</option>
                      <option value="pix_pct">% sobre Valor Líquido / PIX (Rec: 5%)</option>
                      <option value="fixed">Valor Fixo em R$</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      {commissionMode === "fixed" ? "Valor Fixo (R$)" : "Percentual (%)"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={commissionRate}
                      onChange={(e) => setCommissionRate(Number(e.target.value) || 0)}
                      className="w-full border border-zinc-400 bg-white px-3 py-2 font-mono font-bold"
                    />
                  </div>
                  <div className="border border-zinc-300 bg-white p-2.5 font-mono">
                    <span className="text-[10px] text-zinc-500 block">RESULTADO ESTIMADO</span>
                    <div className="text-sm font-black text-zinc-950 mt-0.5">
                      Iago: {formatBRL(financials.commissionAmount)}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-bold">
                      Loja: {formatBRL(financials.storeNetProfit)} ({financials.marginPct}% MB)
                    </div>
                  </div>
                </div>
              </div>

              {/* Registro da Venda */}
              <div className="border border-zinc-300 p-4 space-y-3 text-xs">
                <div className="font-mono text-xs font-black uppercase text-zinc-950">
                  Registro de Venda & Acerto da Parceria
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      Condição de Pagamento
                    </label>
                    <select
                      value={soldPaymentMethod}
                      onChange={(e) => handlePaymentMethodPreset(e.target.value)}
                      className="w-full border border-zinc-400 bg-white px-3 py-2 font-bold"
                    >
                      <option value="pix">PIX à Vista (12% OFF)</option>
                      <option value="credit_1x">Cartão 1x (10% OFF)</option>
                      <option value="credit_10x">Cartão 2x a 10x sem juros</option>
                      <option value="trade_in">Usado na Troca + PIX/Cartão</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      Nome do Comprador (Opcional)
                    </label>
                    <input
                      value={soldBuyerName}
                      onChange={(e) => setSoldBuyerName(e.target.value)}
                      placeholder="Ex: Lucas (Bragança)"
                      className="w-full border border-zinc-400 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      Valor Cobrado do Cliente (Bruto R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={soldGrossAmount || ""}
                      onChange={(e) => setSoldGrossAmount(Number(e.target.value) || 0)}
                      className="w-full border border-zinc-400 px-3 py-2 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-zinc-500 block mb-1">
                      Valor Líquido Recebido (sem taxa maquininha R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={soldNetAmount || ""}
                      onChange={(e) => setSoldNetAmount(Number(e.target.value) || 0)}
                      className="w-full border-2 border-zinc-950 px-3 py-2 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2 font-mono text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={commissionPaid}
                      onChange={(e) => setCommissionPaid(e.target.checked)}
                    />
                    <span>Comissão já paga pelo Felipe (PIX acertado)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={marketplacePaused}
                      onChange={(e) => setMarketplacePaused(e.target.checked)}
                    />
                    <span>Anúncios pausados no Marketplace / OLX</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] font-bold uppercase text-zinc-500 block mb-1">
                  Observações Internas da Parceria
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Troca de SSD na hora, combinado com Felipe, etc."
                  className="w-full border border-zinc-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}
        </div>

        {/* Rodapé de Ações */}
        <div className="border-t-2 border-zinc-950 bg-zinc-100 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div>
            {isEditing && onDeleted && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDelete()}
                className="px-3 py-2 border border-red-600 text-red-700 hover:bg-red-50 font-mono text-xs font-bold uppercase cursor-pointer"
              >
                Excluir
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void persistBuild()}
              className="border-2 border-zinc-950 bg-white hover:bg-zinc-200 text-zinc-950 font-mono text-xs font-bold uppercase px-4 py-2.5 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Salvando..." : "Salvar"}</span>
            </button>

            {status !== "published" && status !== "sold" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistBuild("published")}
                className="bg-zinc-950 hover:bg-zinc-800 text-white font-mono text-xs font-bold uppercase px-4 py-2.5 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>Salvar e Publicar em /pcgamer</span>
              </button>
            )}

            {status !== "sold" && tab === "sale" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistBuild("sold")}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold uppercase px-4 py-2.5 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirmar Venda e Baixar da Vitrine</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
