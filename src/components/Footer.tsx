import Link from "next/link";
import { Instagram, Facebook, ArrowUpRight, Phone } from "lucide-react";

import { brand } from "@/lib/brand";
import TrackedWhatsAppLink from "./TrackedWhatsAppLink";
import CyberLogo from "./CyberLogo";

/**
 * Footer — Cyber Informática (Monocromático Preto, Cinza e Branco & Google Ads Safe)
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#09090b] border-t border-zinc-800 pt-12 pb-28 md:py-16 mt-auto text-zinc-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4 pb-12 border-b border-zinc-800">
          {/* Brand + Resumo */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <CyberLogo height={32} variant="dark" />
            </Link>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              Há 10 anos no Centro de Bragança Paulista. PCs Gamer à pronta-entrega, manutenção e upgrades de computadores e notebooks no térreo e assistência especializada em celulares no 2º andar.
            </p>
            <div className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-white border border-zinc-700 bg-zinc-900 px-3 py-1">
              GARANTIA LEGAL CDC 90 DIAS
            </div>
          </div>

          {/* Contato e Localização */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white mb-4">
              ENDEREÇO & CONTATO
            </h3>
            <ul className="space-y-2.5 text-xs text-zinc-300 font-mono">
              <li>
                {brand.address.street}, {brand.address.number} — Centro
                <br />
                {brand.address.city} / SP
              </li>
              <li className="text-zinc-400">{brand.openingHours}</li>
              <li>
                <a
                  href={`tel:+${brand.landline}`}
                  className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>Fixo: {brand.landlineFormatted}</span>
                </a>
              </li>
              <li>
                <TrackedWhatsAppLink
                  phone={brand.whatsapp}
                  message="Olá! Vim pelo site da Cyber Informática."
                  source="footer"
                  className="text-white hover:text-zinc-300 underline underline-offset-4 font-bold transition-colors"
                  ariaLabel="Abrir WhatsApp da Cyber Informática"
                >
                  WhatsApp: {brand.whatsappFormatted}
                </TrackedWhatsAppLink>
              </li>
            </ul>
          </div>

          {/* Links Rápidos */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white mb-4">
              NAVEGAÇÃO
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/pcgamer" className="text-white font-semibold hover:underline transition-colors">
                  PC Gamer à Pronta-Entrega (/pcgamer)
                </Link>
              </li>
              <li>
                <Link href="/#servicos" className="text-zinc-300 hover:text-white transition-colors">
                  Manutenção PC & Notebook (1º Andar)
                </Link>
              </li>
              <li>
                <Link href="/#celulares" className="text-zinc-300 hover:text-white transition-colors">
                  Manutenção de Celulares (2º Andar)
                </Link>
              </li>
              <li>
                <Link href="/suporte-ti" className="text-zinc-300 hover:text-white transition-colors">
                  Suporte em TI para Empresas
                </Link>
              </li>
              <li>
                <Link href="/contato" className="text-zinc-300 hover:text-white transition-colors">
                  Contato & Orçamento
                </Link>
              </li>
              <li>
                <Link href="/status" className="text-white font-mono font-bold uppercase hover:underline transition-colors">
                  Consultar Ordem de Serviço &rarr;
                </Link>
              </li>
              <li>
                <Link href="/politica-privacidade" className="text-zinc-500 hover:text-zinc-300 transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos-de-uso" className="text-zinc-500 hover:text-zinc-300 transition-colors">
                  Termos de Uso
                </Link>
              </li>
            </ul>
          </div>

          {/* Laboratório 2º Andar — Celulares */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white mb-4">
              2º ANDAR // MANUTENÇÃO DE CELULARES
            </h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Tela quebrada, bateria viciada, conector de carga, aparelho molhado ou que não liga? Assistência própria para iPhone, Samsung, Motorola e Xiaomi com peças selecionadas e garantia de 90 dias.
            </p>
            <TrackedWhatsAppLink
              phone={brand.whatsapp}
              message="Olá! Vim pelo site da Cyber Informática e gostaria de orçar uma manutenção de celular."
              source="footer_celulares"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-black bg-white hover:bg-zinc-200 transition-colors px-4 py-2.5 uppercase tracking-wider"
            >
              <span>Orçar Manutenção de Celular</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </TrackedWhatsAppLink>
          </div>
        </div>

        {/* Disclaimer Legal & Google Ads Compliance */}
        <div className="pt-8 text-[11px] text-zinc-500 leading-relaxed space-y-4">
          <p>
            <strong className="text-zinc-400">Conformidade Legal & Marcas Registradas:</strong> A Cyber Informática é um comércio varejista de equipamentos de informática e laboratório técnico independente com sede física em Bragança Paulista/SP. Todas as marcas e modelos citados pertencem aos seus respectivos fabricantes e são mencionados exclusivamente para referência de compatibilidade. Nossos serviços contam com garantia legal de 90 dias nos termos do Artigo 26 do Código de Defesa do Consumidor (Lei Federal nº 8.078/1990).
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-zinc-900 font-mono">
            <p className="text-zinc-500">
              © {year} {brand.name} — RUA CORONEL TEÓFILO LEME, 967, CENTRO, BRAGANÇA PAULISTA - SP.
            </p>
            <div className="flex items-center gap-4 text-zinc-400">
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-white transition-colors"
              >
                <Instagram size={18} />
              </a>
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:text-white transition-colors"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}