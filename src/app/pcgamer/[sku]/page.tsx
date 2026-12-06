import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Gamepad2, ShieldCheck } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import PcGamerDetailClient from "@/components/PcGamerDetailClient";
import PcGamerWhatsAppButton from "@/components/PcGamerWhatsAppButton";
import { brand } from "@/lib/brand";
import {
  buildPcGamerWhatsAppMessage,
  formatBRL,
  getShowroomPCBySlug,
  getShowroomPCs,
} from "@/lib/showroom";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ sku: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sku } = await params;
  const pc = await getShowroomPCBySlug(sku);

  if (!pc) {
    return {
      title: `PC Gamer Pronta-Entrega | ${brand.name}`,
      description:
        "Confira os computadores Gamer disponíveis hoje na bancada da Cyber Informática em Bragança Paulista.",
    };
  }

  const priceSnippet = pc.priceCash ? ` por ${formatBRL(pc.priceCash)} no PIX` : "";
  const description = `${pc.name} (${pc.cpu}, ${pc.gpu}, ${pc.ram}, ${pc.storage})${priceSnippet}. Teste ligado na bancada e retire hoje na Cyber Informática em Bragança Paulista.`;

  return {
    title: `${pc.name} (${pc.sku}) — PC Gamer Bragança Paulista | ${brand.name}`,
    description,
    alternates: {
      canonical: `${brand.url}/pcgamer/${pc.slug}`,
    },
    openGraph: {
      title: `${pc.name}${priceSnippet} — ${brand.name}`,
      description,
      url: `${brand.url}/pcgamer/${pc.slug}`,
      type: "website",
      images: pc.imageUrl
        ? [{ url: pc.imageUrl, alt: pc.name }]
        : [{ url: `${brand.url}/opengraph-image?v=2026`, width: 1200, height: 630, alt: pc.name }],
    },
  };
}

export default async function PcGamerSetupPage({ params }: PageProps) {
  const { sku } = await params;
  const [pc, { pcs: allPcs }] = await Promise.all([
    getShowroomPCBySlug(sku),
    getShowroomPCs(),
  ]);

  if (!pc) {
    const fallbackMessage = buildPcGamerWhatsAppMessage({
      customNote: `Vim pelo link /pcgamer/${sku}. Quero saber quais setups equivalentes estão disponíveis hoje na loja.`,
      pagePath: `/pcgamer/${sku}`,
    });

    return (
      <>
        <Header />
        <main className="min-h-screen bg-white text-zinc-950 font-sans antialiased py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <Link
              href="/pcgamer"
              className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-zinc-600 hover:text-zinc-950 mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar para a Vitrine PC Gamer</span>
            </Link>

            <div className="border-2 border-zinc-950 bg-zinc-50 p-6 sm:p-10 space-y-5">
              <span className="inline-block font-mono text-[11px] font-bold uppercase bg-zinc-950 text-white px-2.5 py-1">
                SETUP VENDIDO OU ATUALIZADO
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">
                Este PC acabou de sair da bancada — mas temos opções equivalentes hoje!
              </h1>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Nosso estoque de computadores pronta-entrega gira rápido na loja física. Veja os
                setups disponíveis agora na vitrine ou chame no WhatsApp para montarmos uma
                configuração idêntica ou melhor no mesmo valor.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/pcgamer"
                  className="bg-zinc-950 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-3.5 px-6 text-xs flex items-center justify-center gap-2 transition-colors min-h-[46px]"
                >
                  <span>Ver Setups Disponíveis Agora</span>
                </Link>
                <PcGamerWhatsAppButton
                  phone={brand.whatsapp}
                  message={fallbackMessage}
                  source="pcgamer_soldout_wa"
                  sku={sku}
                  pcName={`Equivalente a ${sku}`}
                  pagePath={`/pcgamer/${sku}`}
                  className="border border-zinc-900 bg-white hover:bg-zinc-100 text-zinc-950 font-mono font-bold uppercase tracking-wider py-3.5 px-6 text-xs flex items-center justify-center gap-2 transition-colors min-h-[46px]"
                >
                  <span>Pedir Setup Equivalente no WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </PcGamerWhatsAppButton>
              </div>
            </div>
          </div>
        </main>
        <Footer />
        <WhatsAppButton />
      </>
    );
  }

  const related = allPcs.filter((item) => item.id !== pc.id).slice(0, 3);

  const specRows = [
    { label: "PROCESSADOR (CPU)", value: pc.cpu },
    { label: "PLACA DE VÍDEO (GPU)", value: pc.gpu },
    { label: "MEMÓRIA RAM", value: pc.ram },
    { label: "ARMAZENAMENTO (SSD)", value: pc.storage },
    ...(pc.motherboard ? [{ label: "PLACA-MÃE", value: pc.motherboard }] : []),
    { label: "FONTE & GABINETE", value: pc.psuCase },
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white text-zinc-950 font-sans antialiased">
        {/* Breadcrumb Topo */}
        <div className="bg-[#09090b] text-white border-b border-zinc-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/pcgamer"
              className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Todos os PCs Gamer</span>
            </Link>
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {pc.tierLabel} · <strong className="text-white">{pc.sku}</strong>
            </div>
          </div>
        </div>

        {/* Detalhe Principal */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Coluna Esquerda: Foto + Ficha Técnica */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-2">
                  <Gamepad2 className="w-3.5 h-3.5 text-zinc-950" />
                  <span>CYBER INFORMÁTICA · BRAGANÇA PAULISTA</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight mb-2">
                  {pc.name}
                </h1>
                <p className="text-sm text-zinc-600 leading-relaxed">{pc.subtitle}</p>
              </div>

              {pc.imageUrl && (
                <div className="border-2 border-zinc-950 bg-zinc-950 overflow-hidden aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pc.imageUrl}
                    alt={`${pc.name} — ${pc.cpu} + ${pc.gpu}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Ficha Técnica Completa */}
              <div className="border-2 border-zinc-950 bg-white">
                <div className="bg-zinc-950 text-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider">
                  Especificação Técnica da Máquina
                </div>
                <div className="divide-y divide-zinc-200">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                    >
                      <span className="font-mono text-[11px] font-bold uppercase text-zinc-500">
                        {row.label}
                      </span>
                      <strong className="text-sm font-bold text-zinc-950 sm:text-right">
                        {row.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {pc.fpsSummary && (
                <div className="border-2 border-zinc-950 bg-zinc-950 text-white p-4 font-mono text-xs font-bold">
                  DESEMPENHO ESTIMADO: {pc.fpsSummary}
                </div>
              )}

              {pc.runsTags.length > 0 && (
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase text-zinc-500 block mb-2">
                    IDEAL PARA RODAR
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {pc.runsTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-zinc-100 border border-zinc-300 font-mono text-xs font-bold text-zinc-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="border border-zinc-300 bg-zinc-50 p-4 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
                  <div className="text-xs text-zinc-700">
                    <strong className="text-zinc-950 block">Garantia Direto na Loja Física</strong>
                    Sem dor de cabeça com Correios. Suporte na Rua Coronel Teófilo Leme, 967.
                  </div>
                </div>
                <div className="border border-zinc-300 bg-zinc-50 p-4 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
                  <div className="text-xs text-zinc-700">
                    <strong className="text-zinc-950 block">Teste Ligado na Bancada</strong>
                    Você confere o PC rodando jogos e temperaturas antes de levar para casa.
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna Direita: Preço + Upgrades + CTA WhatsApp */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <PcGamerDetailClient pc={pc} />
            </div>
          </div>

          {/* Outros Setups Disponíveis */}
          {related.length > 0 && (
            <div className="mt-16 pt-10 border-t-2 border-zinc-950">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight">
                  Outros PCs disponíveis na loja hoje
                </h2>
                <Link
                  href="/pcgamer"
                  className="font-mono text-xs font-bold uppercase underline underline-offset-4 text-zinc-950"
                >
                  Ver todos →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/pcgamer/${item.slug}`}
                    className="border border-zinc-300 hover:border-zinc-950 p-4 bg-white transition-colors block"
                  >
                    <div className="font-mono text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      {item.sku} · {item.tierLabel}
                    </div>
                    <h3 className="text-base font-extrabold text-zinc-950 mb-1">{item.name}</h3>
                    <p className="text-xs text-zinc-600 mb-3 truncate">
                      {item.cpu} · {item.gpu}
                    </p>
                    {item.priceCash && (
                      <div className="font-mono text-base font-black text-zinc-950">
                        {formatBRL(item.priceCash)}{" "}
                        <span className="text-[10px] font-normal text-zinc-500">PIX</span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
