"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Gamepad2,
  Plus,
  Rocket,
  Sparkles,
} from "lucide-react";
import { createCRMBrowserClient } from "@/app/admin/lib/supabase/client";
import {
  buildMarketplaceAdCopy,
  computeBuildFinancials,
  type PcBuildRecord,
  type PcBuildStatus,
} from "@/lib/pcBuilds";
import { calculateKabumPricing, formatBRL } from "@/lib/showroom";
import PcBuildEditorModal from "./PcBuildEditorModal";

export interface PcGamerLeadRow {
  id: string;
  name: string;
  message: string;
  created_at: string;
}

interface Props {
  initialBuilds: PcBuildRecord[];
  recentLeads: PcGamerLeadRow[];
  migrationMissing: boolean;
}

const STATUS_BADGE: Record<PcBuildStatus, { label: string; cls: string }> = {
  recipe: { label: "📝 Receita", cls: "bg-zinc-200 text-zinc-900 border-zinc-400" },
  buying: { label: "🛒 Comprando", cls: "bg-amber-100 text-amber-900 border-amber-400" },
  building: { label: "🔧 Montagem / Fotos", cls: "bg-blue-100 text-blue-900 border-blue-400" },
  published: { label: "🟢 No Ar (/pcgamer)", cls: "bg-zinc-950 text-white border-zinc-950" },
  sold: { label: "💰 Vendido", cls: "bg-emerald-100 text-emerald-900 border-emerald-500" },
};

export default function PcGamerAdminClient({
  initialBuilds,
  recentLeads,
  migrationMissing,
}: Props) {
  const [builds, setBuilds] = useState<PcBuildRecord[]>(initialBuilds);
  const [activeTab, setActiveTab] = useState<
    "all" | "pipeline" | "published" | "sold" | "leads"
  >("all");
  const [editingBuild, setEditingBuild] = useState<PcBuildRecord | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const published = builds.filter((b) => b.status === "published");
    const activeNonSold = builds.filter((b) => b.status !== "sold");
    const sold = builds.filter((b) => b.status === "sold");

    const publishedPixValue = published.reduce((acc, b) => acc + (Number(b.price_pix) || 0), 0);
    const capitalInParts = activeNonSold.reduce((acc, b) => acc + (Number(b.total_cost) || 0), 0);

    let pendingCommission = 0;
    let paidCommission = 0;
    let totalRealizedProfit = 0;

    for (const b of sold) {
      const fin = computeBuildFinancials({
        totalCost: Number(b.total_cost) || 0,
        pricePix: Number(b.price_pix) || 0,
        soldNetAmount: b.sold_net_amount,
        commissionMode: b.commission_mode,
        commissionRate: Number(b.commission_rate) || 0,
      });
      const comm = b.commission_amount !== null ? Number(b.commission_amount) : fin.commissionAmount;
      totalRealizedProfit += fin.grossProfit;
      if (b.commission_paid) paidCommission += comm;
      else pendingCommission += comm;
    }

    const needPauseAlerts = sold.filter((b) => !b.marketplace_paused);

    return {
      publishedCount: published.length,
      publishedPixValue,
      capitalInParts,
      pendingCommission,
      paidCommission,
      totalRealizedProfit,
      soldCount: sold.length,
      needPauseAlerts,
    };
  }, [builds]);

  const filteredBuilds = useMemo(() => {
    if (activeTab === "pipeline") {
      return builds.filter((b) => ["recipe", "buying", "building"].includes(b.status));
    }
    if (activeTab === "published") {
      return builds.filter((b) => b.status === "published");
    }
    if (activeTab === "sold") {
      return builds.filter((b) => b.status === "sold");
    }
    return builds;
  }, [activeTab, builds]);

  async function quickPatch(id: string, slug: string, patch: Partial<PcBuildRecord>) {
    const supabase = createCRMBrowserClient();
    const { data, error } = await supabase
      .from("pc_builds")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (!error && data) {
      setBuilds((prev) =>
        prev.map((b) => (b.id === id ? (data as unknown as PcBuildRecord) : b))
      );
      fetch("/api/admin/pcgamer/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      }).catch(() => {});
    }
  }

  async function copyAd(build: PcBuildRecord, channel: "marketplace" | "olx") {
    const txt = buildMarketplaceAdCopy(build, channel);
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedId(`${build.id}_${channel}`);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-zinc-950 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-1">
            <Gamepad2 className="w-3.5 h-3.5 text-zinc-950" />
            <span>MÓDULO ISOLADO DA PARCERIA · ZERO IMPACTO NO DRE/PDV DA LOJA</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-950 tracking-tight">
            Painel PC Gamer & Vitrine `/pcgamer`
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">
            Receita de peças, upload direto de fotos (`Ctrl+V`), publicação instantânea em{" "}
            <Link href="/pcgamer" target="_blank" className="underline font-bold text-zinc-950">
              cyberinformatica.tech/pcgamer
            </Link>{" "}
            e caderninho de acertos da parceria.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/pcgamer"
            target="_blank"
            className="border-2 border-zinc-950 bg-white hover:bg-zinc-100 text-zinc-950 px-3.5 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
          >
            <span>Abrir Vitrine</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            disabled={migrationMissing}
            onClick={() => setCreatingNew(true)}
            className="bg-zinc-950 hover:bg-zinc-800 text-white px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Build / Receita</span>
          </button>
        </div>
      </div>

      {/* Aviso se a migration 0050 ainda não foi rodada no Supabase */}
      {migrationMissing && (
        <div className="border-2 border-amber-600 bg-amber-50 p-5 space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-black uppercase text-amber-900">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Ação única necessária: rodar a migration SQL 0050 no Supabase</span>
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            A tabela isolada <code className="font-mono font-bold">public.pc_builds</code> e o
            bucket <code className="font-mono font-bold">pcgamer-photos</code> ainda não foram
            criados no banco. Execute o arquivo{" "}
            <code className="font-mono font-bold">
              supabase/migrations/0050_pc_builds_partner_hub.sql
            </code>{" "}
            no SQL Editor do Supabase e recarregue esta página.
          </p>
        </div>
      )}

      {/* Alerta de anúncios externos pendentes de pausa */}
      {metrics.needPauseAlerts.length > 0 && (
        <div className="border-2 border-red-600 bg-red-50 p-4 space-y-2">
          <div className="font-mono text-xs font-black uppercase text-red-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              PC(s) vendido(s) — lembre de pausar os anúncios no Marketplace / OLX:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {metrics.needPauseAlerts.map((b) => (
              <div
                key={b.id}
                className="border border-red-300 bg-white px-3 py-1.5 flex items-center gap-2 text-xs font-mono"
              >
                <strong className="text-red-900">
                  {b.sku} ({b.title})
                </strong>
                <button
                  type="button"
                  onClick={() => void quickPatch(b.id, b.slug, { marketplace_paused: true })}
                  className="bg-red-700 hover:bg-red-800 text-white px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer"
                >
                  ✓ Já Pausei
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4 Cards Financeiros da Parceria (100% isolado do DRE da loja) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
        <div className="border-2 border-zinc-950 bg-white p-4">
          <span className="text-[10px] font-bold uppercase text-zinc-500 block">
            No Ar em /pcgamer
          </span>
          <strong className="text-2xl font-black text-zinc-950 block mt-1">
            {metrics.publishedCount} {metrics.publishedCount === 1 ? "PC" : "PCs"}
          </strong>
          <span className="text-[11px] text-zinc-600">
            Estoque vitrine: {formatBRL(metrics.publishedPixValue)} PIX
          </span>
        </div>

        <div className="border-2 border-zinc-950 bg-white p-4">
          <span className="text-[10px] font-bold uppercase text-zinc-500 block">
            Capital em Peças (Ativas)
          </span>
          <strong className="text-2xl font-black text-zinc-950 block mt-1">
            {formatBRL(metrics.capitalInParts)}
          </strong>
          <span className="text-[11px] text-zinc-600">Receita + Montagem + No Ar</span>
        </div>

        <div className="border-2 border-zinc-950 bg-zinc-950 text-white p-4">
          <span className="text-[10px] font-bold uppercase text-zinc-400 block">
            Comissão a Receber (Iago)
          </span>
          <strong className="text-2xl font-black text-white block mt-1">
            {formatBRL(metrics.pendingCommission)}
          </strong>
          <span className="text-[11px] text-zinc-400">
            Já acertado: {formatBRL(metrics.paidCommission)}
          </span>
        </div>

        <div className="border-2 border-zinc-950 bg-white p-4">
          <span className="text-[10px] font-bold uppercase text-zinc-500 block">
            Vendas da Parceria ({metrics.soldCount})
          </span>
          <strong className="text-2xl font-black text-emerald-700 block mt-1">
            {formatBRL(metrics.totalRealizedProfit)}
          </strong>
          <span className="text-[11px] text-zinc-600">Lucro bruto total realizado</span>
        </div>
      </div>

      {/* Abas de Filtro */}
      <div className="flex flex-wrap gap-1.5 border-b border-zinc-300 pb-3 font-mono text-xs">
        {[
          { id: "all" as const, label: `Todos (${builds.length})` },
          {
            id: "pipeline" as const,
            label: `📝 Receita / Montagem (${
              builds.filter((b) => ["recipe", "buying", "building"].includes(b.status)).length
            })`,
          },
          { id: "published" as const, label: `🟢 No Ar (${metrics.publishedCount})` },
          { id: "sold" as const, label: `💰 Vendidos & Acertos (${metrics.soldCount})` },
          { id: "leads" as const, label: `🔥 Cliques da Vitrine (${recentLeads.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 font-bold uppercase border cursor-pointer transition-colors ${
              activeTab === tab.id
                ? "bg-zinc-950 text-white border-zinc-950"
                : "bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Conteúdo: Cliques Recentes da Vitrine OU Lista de Builds */}
      {activeTab === "leads" ? (
        <div className="border-2 border-zinc-950 bg-white divide-y divide-zinc-200">
          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-zinc-500">
              Nenhum clique registrado ainda em /api/pcgamer-lead.
            </div>
          ) : (
            recentLeads.map((lead) => (
              <div key={lead.id} className="p-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <strong className="text-zinc-950">{lead.name}</strong>
                  <span className="text-zinc-500">
                    {new Date(lead.created_at).toLocaleString("pt-BR")}
                  </span>
                </div>
                <pre className="text-xs text-zinc-700 whitespace-pre-wrap font-mono bg-zinc-50 p-2.5 border border-zinc-200">
                  {lead.message}
                </pre>
              </div>
            ))
          )}
        </div>
      ) : filteredBuilds.length === 0 ? (
        <div className="border-2 border-dashed border-zinc-400 bg-zinc-50 p-10 text-center space-y-3">
          <Sparkles className="w-7 h-7 mx-auto text-zinc-500" />
          <p className="text-sm font-bold text-zinc-800">
            Nenhuma máquina nesta aba ainda.
          </p>
          <p className="text-xs text-zinc-600 max-w-md mx-auto">
            Clique em <strong>&ldquo;+ Nova Build / Receita&rdquo;</strong> para montar a lista de
            peças pro Felipe comprar, subir as fotos com Ctrl+V e publicar direto em `/pcgamer`.
          </p>
          {!migrationMissing && (
            <button
              type="button"
              onClick={() => setCreatingNew(true)}
              className="bg-zinc-950 text-white font-mono text-xs font-bold uppercase px-4 py-2.5 cursor-pointer"
            >
              + Criar Primeira Build
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredBuilds.map((b) => {
            const badge = STATUS_BADGE[b.status];
            const pricing = b.price_pix > 0 ? calculateKabumPricing(b.price_pix) : null;
            const fin = computeBuildFinancials({
              totalCost: Number(b.total_cost) || 0,
              pricePix: Number(b.price_pix) || 0,
              soldNetAmount: b.sold_net_amount,
              commissionMode: b.commission_mode,
              commissionRate: Number(b.commission_rate) || 0,
            });
            const cover = b.photos && b.photos.length > 0 ? b.photos[0] : null;
            const filledParts = Array.isArray(b.parts)
              ? b.parts.filter((p) => p.name?.trim()).length
              : 0;
            const crateParts = Array.isArray(b.parts)
              ? b.parts.filter((p) => p.name?.trim() && p.in_crate).length
              : 0;

            return (
              <article
                key={b.id}
                className="border-2 border-zinc-950 bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="p-4 border-b border-zinc-200 flex items-start gap-3">
                    {cover ? (
                      <div className="w-24 h-20 bg-zinc-950 border border-zinc-300 shrink-0 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cover} alt={b.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-24 h-20 bg-zinc-100 border border-dashed border-zinc-400 shrink-0 flex items-center justify-center font-mono text-[10px] text-zinc-500 text-center p-1">
                        Sem foto
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`px-2 py-0.5 border font-mono text-[10px] font-bold uppercase ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-zinc-500">
                          {b.sku} · {b.photos?.length || 0} fotos
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-zinc-950 truncate">{b.title}</h3>
                      <p className="text-xs text-zinc-600 truncate">
                        {[b.cpu_spec, b.gpu_spec, b.ram_spec, b.storage_spec]
                          .filter(Boolean)
                          .join(" · ") || "Peças em definição"}
                      </p>
                      {b.status !== "sold" && filledParts > 0 && (
                        <div className="font-mono text-[10px] text-zinc-500">
                          Caixa-Berço: {crateParts}/{filledParts} peças recebidas
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Resumo Financeiro */}
                  <div className="grid grid-cols-3 divide-x divide-zinc-200 bg-zinc-50 border-b border-zinc-200 font-mono text-xs">
                    <div className="p-2.5">
                      <span className="text-[10px] text-zinc-500 block">CUSTO PEÇAS</span>
                      <strong>{formatBRL(fin.totalCost)}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] text-zinc-500 block">
                        {b.status === "sold" ? "LÍQUIDO VENDA" : "PIX (12% OFF)"}
                      </span>
                      <strong>{formatBRL(fin.baseRevenue)}</strong>
                      {pricing && b.status !== "sold" && (
                        <span className="text-[10px] text-zinc-500 block">
                          10x {formatBRL(pricing.maxInstallmentValue)}
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] text-zinc-500 block">
                        COMISSÃO ({b.commission_mode === "profit_pct"
                          ? `${b.commission_rate}% lucro`
                          : b.commission_mode === "pix_pct"
                            ? `${b.commission_rate}% PIX`
                            : "fixa"})
                      </span>
                      <strong className="text-emerald-700">
                        {formatBRL(
                          b.commission_amount !== null
                            ? Number(b.commission_amount)
                            : fin.commissionAmount
                        )}
                      </strong>
                      {b.status === "sold" && (
                        <span
                          className={`block text-[10px] font-bold ${
                            b.commission_paid ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {b.commission_paid ? "✓ PAGA" : "⏳ PENDENTE"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="p-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingBuild(b)}
                      className="bg-zinc-950 hover:bg-zinc-800 text-white px-3 py-1.5 font-bold uppercase cursor-pointer"
                    >
                      Editar / Fotos
                    </button>

                    {b.status !== "published" && b.status !== "sold" && (
                      <button
                        type="button"
                        onClick={() => void quickPatch(b.id, b.slug, { status: "published" })}
                        className="border border-zinc-950 bg-white hover:bg-zinc-100 text-zinc-950 px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Rocket className="w-3 h-3" />
                        <span>Publicar</span>
                      </button>
                    )}

                    {b.status === "published" && (
                      <Link
                        href={`/pcgamer/${b.slug}`}
                        target="_blank"
                        className="border border-zinc-400 bg-white hover:bg-zinc-100 text-zinc-800 px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1"
                      >
                        <span>Ver Página</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}

                    {b.status === "sold" && !b.commission_paid && (
                      <button
                        type="button"
                        onClick={() =>
                          void quickPatch(b.id, b.slug, {
                            commission_paid: true,
                            commission_paid_at: new Date().toISOString(),
                          })
                        }
                        className="bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Marcar Comissão Paga</span>
                      </button>
                    )}
                  </div>

                  {b.status !== "sold" && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void copyAd(b, "marketplace")}
                        className="border border-zinc-300 hover:border-zinc-900 px-2 py-1 text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                        title="Copiar anúncio formatado para Facebook Marketplace"
                      >
                        {copiedId === `${b.id}_marketplace` ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Mkt</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void copyAd(b, "olx")}
                        className="border border-zinc-300 hover:border-zinc-900 px-2 py-1 text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                        title="Copiar anúncio formatado para OLX"
                      >
                        {copiedId === `${b.id}_olx` ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>OLX</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de Edição / Criação */}
      {(creatingNew || editingBuild) && (
        <PcBuildEditorModal
          build={editingBuild}
          existingSkus={builds.map((b) => b.sku)}
          onClose={() => {
            setCreatingNew(false);
            setEditingBuild(null);
          }}
          onSaved={(saved) => {
            setBuilds((prev) => {
              const exists = prev.some((x) => x.id === saved.id);
              return exists
                ? prev.map((x) => (x.id === saved.id ? saved : x))
                : [saved, ...prev];
            });
            setCreatingNew(false);
            setEditingBuild(null);
          }}
          onDeleted={(deletedId) => {
            setBuilds((prev) => prev.filter((x) => x.id !== deletedId));
            setEditingBuild(null);
          }}
        />
      )}
    </div>
  );
}
