import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Gamepad2,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PcGamerCatalogClient from "@/components/PcGamerCatalogClient";
import PcGamerWhatsAppButton from "@/components/PcGamerWhatsAppButton";
import { brand } from "@/lib/brand";
import {
  PCGAMER_PROMO_CODE,
  buildPcGamerWhatsAppMessage,
  getShowroomPCs,
} from "@/lib/showroom";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `PC Gamer Pronta-Entrega em Bragança Paulista | ${brand.name}`,
  description:
    "PC Gamer montado e testado na loja em Bragança Paulista. Teste ligado na bancada antes de levar, troque GPU/RAM/SSD na hora, ganhe 12% OFF no PIX ou parcele em até 10x sem juros com garantia física da Cyber Informática.",
  keywords: [
    "PC Gamer Bragança Paulista",
    "Comprar PC Gamer Bragança Paulista",
    "Montar PC Gamer Bragança Paulista",
    "Loja de PC Gamer Atibaia Extrema",
    "Computador Gamer Pronta Entrega",
    "PC Gamer RTX Radeon Bragança",
  ],
  alternates: {
    canonical: `${brand.url}/pcgamer`,
  },
  openGraph: {
    title: `PC Gamer Pronta-Entrega em Bragança Paulista — ${brand.name}`,
    description:
      "Computadores Gamer montados, testados em bancada e prontos para retirada hoje no Centro de Bragança Paulista. 12% OFF no PIX ou até 10x sem juros com garantia física.",
    url: `${brand.url}/pcgamer`,
    type: "website",
    images: [
      {
        url: `${brand.url}/opengraph-image?v=2026`,
        width: 1200,
        height: 630,
        alt: "PC Gamer Pronta-Entrega — Cyber Informática Bragança Paulista",
      },
    ],
  },
};

const FAQ_ITEMS = [
  {
    q: "Posso testar o PC Gamer ligado na loja antes de comprar?",
    a: "Sim! Todas as máquinas ficam na nossa bancada no Centro de Bragança Paulista (Rua Coronel Teófilo Leme, 967). Você vê o PC ligado, confere temperatura, acabamento e desempenho antes de fechar.",
  },
  {
    q: "Consigo trocar a placa de vídeo, colocar mais RAM ou SSD maior?",
    a: "Sim. Você pode personalizar qualquer máquina da vitrine — subindo RAM para 32GB, SSD para 1TB/2TB, trocando GPU ou colocando Watercooler. Fazemos o ajuste na própria loja.",
  },
  {
    q: "Quais são as formas de pagamento? Aceitam usado na troca?",
    a: "No PIX você ganha 12% de desconto à vista. No crédito à vista (1x) são 10% de desconto, com desconto progressivo até 9x e parcelamento em até 10x sem juros no cartão. Também avaliamos seu PC ou notebook usado na troca.",
  },
  {
    q: "Como funciona a garantia e o código CYBER-FPS?",
    a: "Todos os computadores têm garantia direto na nossa loja física (sem precisar despachar caixa pelos Correios). Informando o código CYBER-FPS desta página no WhatsApp ou no balcão, você ganha otimização Windows/BIOS e instalação gratuita de até 3 jogos.",
  },
];

export default async function PcGamerPage() {
  const { pcs } = await getShowroomPCs();

  const heroMessage = buildPcGamerWhatsAppMessage({
    customNote: "Quero ver os PCs Gamer disponíveis hoje na loja e tirar dúvidas.",
    pagePath: "/pcgamer",
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OfferCatalog",
        name: "Vitrine PC Gamer Pronta-Entrega — Cyber Informática",
        url: `${brand.url}/pcgamer`,
        itemListElement: pcs.map((pc, index) => ({
          "@type": "Offer",
          position: index + 1,
          name: pc.name,
          sku: pc.sku,
          priceCurrency: "BRL",
          price: pc.priceCash || undefined,
          availability:
            pc.inStockQty > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/PreOrder",
          url: `${brand.url}/pcgamer/${pc.slug}`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="min-h-screen bg-white text-zinc-950 font-sans antialiased">
        {/* ================================================================= */}
        {/* HERO ENXUTO MOBILE-FIRST (PRIMEIRO PC VISÍVEL RÁPIDO NO CELULAR)  */}
        {/* ================================================================= */}
        <section className="bg-[#09090b] text-white border-b border-zinc-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-zinc-700 bg-zinc-900 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-200 mb-3 sm:mb-4">
                  <Gamepad2 className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>BRAGANÇA PAULISTA & REGIÃO · PRONTA-ENTREGA NA LOJA</span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-[46px] font-extrabold text-white tracking-tight leading-[1.08] mb-2.5 sm:mb-3.5">
                  PC Gamer Montado na Loja. Teste Ligado e Leve Hoje.
                </h1>

                <p className="text-xs sm:text-base text-zinc-300 leading-relaxed max-w-2xl mb-4 sm:mb-5">
                  Veja o PC ligado na bancada no Centro de Bragança, personalize peças na hora e
                  ganhe <strong className="text-white">12% OFF no PIX</strong> (ou{" "}
                  <strong className="text-white">10% OFF em 1x</strong> até{" "}
                  <strong className="text-white">10x sem juros</strong>) com garantia física.
                </p>

                {/* Faixa Slim Mobile do Código CYBER-FPS (não empurra a vitrine para baixo) */}
                <div className="lg:hidden mb-4 border border-zinc-700 bg-zinc-900/90 px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-zinc-200 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
                    <span className="truncate">
                      Código <strong className="font-mono text-white">{PCGAMER_PROMO_CODE}</strong>: otimização + 3 jogos grátis
                    </span>
                  </div>
                  <span className="font-mono text-[9px] font-bold uppercase bg-white text-black px-1.5 py-0.5 shrink-0">
                    GRÁTIS
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <a
                    href="#setups"
                    className="bg-white hover:bg-zinc-200 text-black font-mono font-bold uppercase tracking-wider py-3 px-5 text-xs flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <span>
                      {pcs.length > 0
                        ? `Ver ${pcs.length} ${pcs.length === 1 ? "Setup Disponível" : "Setups Disponíveis"}`
                        : "Ver Setups & Linhas Gamer"}
                    </span>
                    <ArrowDown className="w-4 h-4 shrink-0" />
                  </a>

                  <PcGamerWhatsAppButton
                    phone={brand.whatsapp}
                    message={heroMessage}
                    source="pcgamer_hero_wa"
                    sku="HERO"
                    pcName="Consulta Hero PC Gamer"
                    pagePath="/pcgamer"
                    className="border border-white bg-zinc-900 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-3 px-5 text-xs flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <span>Falar no WhatsApp Agora</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </PcGamerWhatsAppButton>
                </div>

                <div className="hidden sm:grid mt-6 pt-5 border-t border-zinc-800 grid-cols-3 gap-3 font-mono text-[11px] text-zinc-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    <span>12% OFF no PIX · 10x s/ juros</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    <span>Troca de GPU / RAM / SSD na Hora</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    <span>Bragança, Atibaia e Extrema</span>
                  </div>
                </div>
              </div>

              {/* Cartão Desktop do Código Exclusivo CYBER-FPS */}
              <div className="hidden lg:block lg:col-span-4 border-2 border-white bg-zinc-950 p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                    <Sparkles className="w-3.5 h-3.5" />
                    Bônus da Vitrine Online
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase bg-white text-black px-2 py-0.5">
                    GRÁTIS
                  </span>
                </div>

                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
                    APRESENTE NO WHATSAPP OU NO BALCÃO
                  </span>
                  <div className="border border-dashed border-zinc-500 bg-zinc-900 py-2.5 px-4 text-center font-mono text-xl font-black tracking-[0.2em] text-white">
                    {PCGAMER_PROMO_CODE}
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-zinc-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <span>Otimização Windows, drivers e BIOS (XMP/EXPO)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <span>Instalação gratuita de até 3 jogos na entrega</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                    <span>Teste de estresse e FPS ao vivo na bancada</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* VITRINE PRINCIPAL + PERSONALIZADOR                                */}
        {/* ================================================================= */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
          <PcGamerCatalogClient pcs={pcs} />
        </div>

        {/* ================================================================= */}
        {/* POR QUE COMPRAR NA CYBER (QUEBRA DE OBJEÇÃO LOCAL)                */}
        {/* ================================================================= */}
        <section className="py-12 sm:py-16 bg-zinc-100 border-y border-zinc-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="pb-6 border-b-2 border-zinc-950 mb-8">
              <div className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                03 // SEGURANÇA DE LOJA FÍSICA HÁ 10 ANOS
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">
                Por que comprar seu PC Gamer na Cyber Informática?
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-2 border-zinc-950 divide-y md:divide-y-0 md:divide-x divide-zinc-300 bg-white">
              {[
                {
                  icon: ShieldCheck,
                  num: "01",
                  title: "Zero Risco de Frete",
                  desc: "PC montado por transportadora chega com placa de vídeo empenada ou solta. Aqui você retira testado e lacrado.",
                },
                {
                  icon: Wrench,
                  num: "02",
                  title: "Montagem Limpa & Térmica",
                  desc: "Cabeamento organizado, curva de fans ajustada, XMP/EXPO ativado e teste de temperatura antes da entrega.",
                },
                {
                  icon: Gamepad2,
                  num: "03",
                  title: "Curadoria de Custo-Benefício",
                  desc: "Só usamos fontes certificadas, SSDs NVMe confiáveis e combinações sem gargalo para extrair o máximo FPS real.",
                },
                {
                  icon: MapPin,
                  num: "04",
                  title: "Garantia no Balcão",
                  desc: "Qualquer dúvida, upgrade futuro ou garantia você resolve falando olho no olho na Rua Coronel Teófilo Leme, 967.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.num} className="p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold bg-zinc-950 text-white px-2 py-0.5">
                        {item.num}
                      </span>
                      <Icon className="w-4 h-4 text-zinc-700" />
                    </div>
                    <h3 className="text-base font-extrabold text-zinc-950">{item.title}</h3>
                    <p className="text-xs text-zinc-600 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* FAQ + ENDEREÇO RÁPIDO                                             */}
        {/* ================================================================= */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <div className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                04 // PERGUNTAS FREQUENTES
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight mb-6">
                Dúvidas antes de fechar seu PC
              </h2>

              <div className="divide-y divide-zinc-300 border-y border-zinc-300">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="py-4">
                    <h3 className="text-sm font-extrabold text-zinc-950 mb-1">{item.q}</h3>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border-2 border-zinc-950 bg-zinc-50 p-6 space-y-4">
                <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                  VISITE A BANCADA · BRAGANÇA PAULISTA
                </div>
                <h3 className="text-xl font-extrabold text-zinc-950">
                  Rua Coronel Teófilo Leme, 967 — Centro
                </h3>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Seg a Sex: 09h00 às 18h00 · Sábado: 09h00 às 13h00. Traga sua lista de jogos ou
                  orçamento e testamos juntos na bancada.
                </p>

                <div className="space-y-2.5 pt-2">
                  <PcGamerWhatsAppButton
                    phone={brand.whatsapp}
                    message={heroMessage}
                    source="pcgamer_footer_wa"
                    sku="LOCAL"
                    pcName="Visita Loja PC Gamer"
                    pagePath="/pcgamer"
                    className="w-full bg-zinc-950 hover:bg-zinc-800 text-white font-mono font-bold uppercase tracking-wider py-3.5 px-4 text-xs flex items-center justify-center gap-2 transition-colors min-h-[46px]"
                  >
                    <span>Chamar no WhatsApp ({brand.whatsappFormatted})</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </PcGamerWhatsAppButton>

                  <a
                    href={`tel:+${brand.landline}`}
                    className="w-full border border-zinc-900 bg-white hover:bg-zinc-100 text-zinc-950 font-mono font-bold uppercase tracking-wider py-3 px-4 text-xs flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>Ligar no Fixo ({brand.landlineFormatted})</span>
                  </a>

                  <Link
                    href="/#pc-builder"
                    className="block text-center font-mono text-[11px] font-bold uppercase underline underline-offset-4 text-zinc-700 hover:text-zinc-950 pt-1"
                  >
                    Ou montar configuração do zero no PC Builder →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
