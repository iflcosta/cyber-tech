import { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { ContactForm } from "./ContactForm";
import { brand } from "@/lib/brand";
import TrackedWhatsAppLink from "@/components/TrackedWhatsAppLink";
import { MapPin, Clock, Mail, Phone, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Contato | Cyber Informática",
  description:
    "Fale com a equipe da Cyber Informática em Bragança Paulista. PC Gamer pronta-entrega, manutenção de computadores e notebooks, assistência em celulares e suporte em TI.",
  alternates: { canonical: `${brand.url}/contato` },
  openGraph: {
    title: "Contato | Cyber Informática",
    description:
      "Fale com a equipe da Cyber Informática em Bragança Paulista. PC Gamer, manutenção de PCs/notebooks, celulares e suporte em TI.",
    url: `${brand.url}/contato`,
    images: [
      {
        url: `${brand.url}/opengraph-image?v=2026`,
        width: 1200,
        height: 630,
        alt: "Contato - Cyber Informática",
        type: "image/png",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
};

const whatsappMessage =
  "Olá! Vim pela página de contato da Cyber Informática e gostaria de um orçamento.";

export default function ContatoPage() {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${brand.address.street}, ${brand.address.number} - ${brand.address.city} - SP`
  )}`;

  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-[#09090b] text-zinc-100 pt-8 sm:pt-14 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
            {/* Coluna esquerda — endereço e canais diretos */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-400 border border-zinc-800 bg-zinc-900 px-3 py-1 mb-4">
                  CONTATO · BRAGANÇA PAULISTA
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
                  Fale direto com a equipe da loja.
                </h1>
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  Envie sua mensagem para orçamento de PC Gamer, manutenção de computadores e
                  notebooks, assistência em celulares ou suporte em TI. Atendimento humano e rápido.
                </p>
              </div>

              <div className="divide-y divide-zinc-800 border-y border-zinc-800">
                <div className="py-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 border border-zinc-700 bg-zinc-900 flex items-center justify-center shrink-0 text-white">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1">
                      Endereço
                    </p>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-zinc-200 hover:text-white underline underline-offset-4 transition-colors"
                    >
                      {brand.address.street}, {brand.address.number} — Centro
                      <br />
                      {brand.address.city} / SP · CEP 12900-005
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 border border-zinc-700 bg-zinc-900 flex items-center justify-center shrink-0 text-white">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1">
                      Horário de Funcionamento
                    </p>
                    <p className="text-sm text-zinc-200">{brand.openingHours}</p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 border border-zinc-700 bg-zinc-900 flex items-center justify-center shrink-0 text-white">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1">
                      Telefones
                    </p>
                    <p className="text-sm text-zinc-200 font-mono">
                      Fixo:{" "}
                      <a href={`tel:+${brand.landline}`} className="hover:text-white underline">
                        {brand.landlineFormatted}
                      </a>{" "}
                      · WhatsApp: {brand.whatsappFormatted}
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 border border-zinc-700 bg-zinc-900 flex items-center justify-center shrink-0 text-white">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1">
                      E-mail
                    </p>
                    <a
                      href={`mailto:${brand.email}`}
                      className="text-sm text-zinc-200 hover:text-white transition-colors"
                    >
                      {brand.email}
                    </a>
                  </div>
                </div>
              </div>

              <TrackedWhatsAppLink
                phone={brand.whatsapp}
                message={whatsappMessage}
                source="contato"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black font-mono font-bold uppercase tracking-wider px-6 py-3.5 text-xs transition-colors min-h-[48px]"
                ariaLabel="Abrir WhatsApp da Cyber Informática"
              >
                <span>Chamar no WhatsApp Agora</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </TrackedWhatsAppLink>
            </div>

            {/* Coluna direita — formulário */}
            <div className="lg:col-span-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
