import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { PCGAMER_PROMO_CODE } from "@/lib/showroom";

export const dynamic = "force-dynamic";

interface LeadPayload {
  source?: string;
  sku?: string | null;
  pcName?: string | null;
  priceCash?: number | null;
  pagePath?: string | null;
  targetChannel?: string | null;
  promoCode?: string | null;
  upgrades?: string[];
  utm?: Record<string, string>;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as LeadPayload;
    const sku = String(body.sku || "VITRINE").slice(0, 60);
    const pcName = String(body.pcName || "Consulta Geral PC Gamer").slice(0, 120);
    const source = String(body.source || "pcgamer_cta").slice(0, 80);
    const pagePath = String(body.pagePath || "/pcgamer").slice(0, 120);
    const promoCode = String(body.promoCode || PCGAMER_PROMO_CODE).slice(0, 40);
    const targetChannel = String(body.targetChannel || "loja").slice(0, 40);
    const upgrades = Array.isArray(body.upgrades)
      ? body.upgrades.map((u) => String(u).slice(0, 60)).slice(0, 8)
      : [];
    const utm = body.utm && typeof body.utm === "object" ? body.utm : {};

    const utmSummary = Object.entries(utm)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}=${String(v).slice(0, 60)}`)
      .join(" | ");

    const messageLines = [
      `[ATRIBUIÇÃO /PCGAMER · IAGO] Código: ${promoCode}`,
      `Setup: ${pcName} (${sku})`,
      body.priceCash ? `Valor PIX: R$ ${Number(body.priceCash).toFixed(2)}` : null,
      upgrades.length > 0 ? `Upgrades selecionados: ${upgrades.join(", ")}` : null,
      `Página: ${pagePath} · Botão: ${source} · Destino WA: ${targetChannel}`,
      utmSummary ? `UTMs: ${utmSummary}` : "UTMs: orgânico/direto",
    ].filter(Boolean);

    const url = process.env.NEXT_PUBLIC_SUPABASE_CRM_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.SUPABASE_CRM_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_CRM_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let persisted = false;
    if (url && key) {
      const supabase = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const { error } = await supabase.from("contact_leads").insert({
        name: `PC Gamer [${sku}] (${promoCode})`,
        email: "pcgamer-lead@cyberinformatica.tech",
        phone: null,
        type: "cliente",
        message: messageLines.join("\n"),
      });

      if (!error) {
        persisted = true;
      } else {
        console.warn("[pcgamer-lead] Aviso ao persistir em contact_leads:", error.message);
      }
    }

    return NextResponse.json({ ok: true, persisted, sku, promoCode });
  } catch (err) {
    console.warn("[pcgamer-lead] Payload inválido:", err);
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
