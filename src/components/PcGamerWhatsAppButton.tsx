"use client";

import { useEffect, useRef } from "react";
import { PCGAMER_PROMO_CODE, sanitizePhone } from "@/lib/showroom";

interface PcGamerWhatsAppButtonProps {
  phone: string;
  message: string;
  source: string;
  sku?: string | null;
  pcName?: string | null;
  priceCash?: number | null;
  pagePath?: string;
  upgrades?: string[];
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function readMergedUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const merged: Record<string, string> = {};
  try {
    const raw = sessionStorage.getItem("cyber_utm");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.assign(merged, parsed as Record<string, string>);
      }
    }
  } catch {
    // ignore storage failures
  }

  const params = new URLSearchParams(window.location.search);
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((key) => {
    const val = params.get(key);
    if (val) merged[key] = val;
  });

  return merged;
}

function resolveChannelPhone(defaultPhone: string): { targetPhone: string; targetChannel: string } {
  const fallback = sanitizePhone(defaultPhone) || defaultPhone.replace(/\D/g, "");
  if (typeof window === "undefined") {
    return { targetPhone: fallback, targetChannel: "loja" };
  }

  const params = new URLSearchParams(window.location.search);
  const canal = (params.get("canal") || "").toLowerCase();
  const waParam = sanitizePhone(params.get("wa"));
  const iagoEnvPhone = sanitizePhone(process.env.NEXT_PUBLIC_IAGO_WHATSAPP);

  if (waParam) {
    return { targetPhone: waParam, targetChannel: "custom_wa" };
  }
  if (canal === "iago" && iagoEnvPhone) {
    return { targetPhone: iagoEnvPhone, targetChannel: "iago" };
  }
  return { targetPhone: fallback, targetChannel: "loja" };
}

/**
 * Botão WhatsApp exclusivo da vitrine /pcgamer e /pcgamer/[sku].
 * - Suporta override de WhatsApp via query param (?canal=iago com NEXT_PUBLIC_IAGO_WHATSAPP ou ?wa=5511...)
 * - Injeta UTMs da sessão na mensagem pré-preenchida
 * - Dispara conversão Google Ads/GA4 (click_whatsapp + generate_lead) e Meta Pixel (Lead)
 * - Envia registro assíncrono não-bloqueante para /api/pcgamer-lead para auditoria de comissão
 */
export default function PcGamerWhatsAppButton({
  phone,
  message,
  source,
  sku = null,
  pcName = null,
  priceCash = null,
  pagePath = "/pcgamer",
  upgrades = [],
  className,
  ariaLabel,
  children,
}: PcGamerWhatsAppButtonProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const trackingRef = useRef<{ utm: Record<string, string>; targetChannel: string }>({
    utm: {},
    targetChannel: "loja",
  });

  useEffect(() => {
    const utm = readMergedUtm();
    const { targetPhone, targetChannel } = resolveChannelPhone(phone);
    trackingRef.current = { utm, targetChannel };

    const originTag = utm.utm_source
      ? `\nOrigem: ${utm.utm_source}${utm.utm_medium ? `/${utm.utm_medium}` : ""}${
          utm.utm_campaign ? ` (${utm.utm_campaign})` : ""
        }`
      : "";
    const finalMessage = `${message}${originTag}`;
    const query = new URLSearchParams();
    query.set("text", finalMessage);

    if (linkRef.current) {
      linkRef.current.href = `https://wa.me/${targetPhone}?${query.toString()}`;
    }
  }, [message, phone]);

  const initialPhone = sanitizePhone(phone) || phone.replace(/\D/g, "");
  const initialHref = `https://wa.me/${initialPhone}?text=${encodeURIComponent(message)}`;

  const handleClick = () => {
    if (typeof window !== "undefined") {
      const { utm, targetChannel } = trackingRef.current;

      if (typeof window.gtag === "function") {
        window.gtag("event", "click_whatsapp", {
          event_category: "pcgamer",
          event_label: `${source}${sku ? `_${sku}` : ""}`,
          value: priceCash || undefined,
          currency: "BRL",
          transport_type: "beacon",
        });
        window.gtag("event", "generate_lead", {
          event_category: "pcgamer",
          event_label: sku || "vitrine",
          value: priceCash || undefined,
          currency: "BRL",
          transport_type: "beacon",
        });
      }

      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: pcName || "PC Gamer Cyber",
          content_category: "PC Gamer",
          content_ids: sku ? [sku] : undefined,
          value: priceCash || undefined,
          currency: "BRL",
        });
      }

      const payload = JSON.stringify({
        source,
        sku,
        pcName,
        priceCash,
        pagePath,
        targetChannel,
        promoCode: PCGAMER_PROMO_CODE,
        upgrades,
        utm,
      });

      try {
        if (navigator.sendBeacon) {
          const blob = new Blob([payload], { type: "application/json" });
          navigator.sendBeacon("/api/pcgamer-lead", blob);
        } else {
          fetch("/api/pcgamer-lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        // Nunca bloquear o redirecionamento para o WhatsApp
      }
    }
  };

  return (
    <a
      ref={linkRef}
      href={initialHref}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </a>
  );
}
