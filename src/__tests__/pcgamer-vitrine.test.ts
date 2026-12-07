import { describe, it, expect } from "vitest";
import {
  PCGAMER_PROMO_CODE,
  buildPcGamerWhatsAppMessage,
  calculateKabumPricing,
  parseErpStockToShowroom,
  sanitizePhone,
  slugifySku,
} from "@/lib/showroom";

describe("Vitrine /pcgamer & Atribuição de Leads", () => {
  it("normaliza SKUs e nomes para slug limpo de campanha", () => {
    expect(slugifySku("CYB-PC 01 / RTX")).toBe("cyb-pc-01-rtx");
    expect(slugifySku("PC Gamer Básico #2")).toBe("pc-gamer-basico-2");
  });

  it("higieniza telefone brasileiro para formato wa.me sem duplicar 55", () => {
    expect(sanitizePhone("(11) 96664-6190")).toBe("5511966646190");
    expect(sanitizePhone("5511966646190")).toBe("5511966646190");
    expect(sanitizePhone("+55 11 99999-8888")).toBe("5511999998888");
    expect(sanitizePhone("abc")).toBeNull();
  });

  it("interpreta item do ERP com CPU, GPU, Placa-mãe, FPS e WhatsApp override", () => {
    const pc = parseErpStockToShowroom({
      id: "12345678-abcd-efgh",
      internal_sku: "CYB-GAMER-01",
      name: "PC Gamer Cyclone RTX",
      model: "Pronto para Full HD Ultra",
      unit_price: 4290,
      current_stock: 2,
      notes: [
        "CPU: AMD Ryzen 5 5600",
        "GPU: RTX 4060 8GB",
        "RAM: 16GB DDR4 3200MHz",
        "SSD: 1TB NVMe Gen4",
        "Placa-mãe: B550M TUF Gaming",
        "Gabinete: Aquário Vidro + Fonte 650W 80 Plus",
        "FPS: CS2 280+ FPS · GTA RP 120+ FPS",
        "Roda: CS2, Valorant, GTA RP, Fortnite",
        "WhatsApp: (11) 98888-7777",
      ].join("\n"),
    });

    expect(pc.slug).toBe("cyb-gamer-01");
    expect(pc.tier).toBe("gamer");
    expect(pc.cpu).toBe("AMD Ryzen 5 5600");
    expect(pc.gpu).toBe("RTX 4060 8GB");
    expect(pc.motherboard).toBe("B550M TUF Gaming");
    expect(pc.fpsSummary).toContain("CS2 280+ FPS");
    expect(pc.whatsappOverride).toBe("5511988887777");
    expect(pc.inStockQty).toBe(2);
    expect(pc.priceCash).toBe(4290);
  });

  it("monta mensagem WhatsApp com SKU, upgrades e código CYBER-FPS para atribuição", () => {
    const msg = buildPcGamerWhatsAppMessage({
      pc: {
        name: "PC Gamer Cyclone",
        sku: "CYB-01",
        cpu: "Ryzen 5 5600",
        gpu: "RX 7600 8GB",
        ram: "16GB DDR4",
        storage: "1TB NVMe",
        priceCash: 3990,
      },
      upgrades: ["Subir para 32GB RAM"],
      pagePath: "/pcgamer/cyb-01",
    });

    expect(msg).toContain("CYB-01");
    expect(msg).toContain("cyberinformatica.tech/pcgamer/cyb-01");
    expect(msg).toContain("Subir para 32GB RAM");
    expect(msg).toContain(PCGAMER_PROMO_CODE);
  });

  it("calcula precificação estilo Kabum (12% OFF PIX, 10% OFF 1x reduzindo até 10x sem juros)", () => {
    const pricing = calculateKabumPricing(3520);

    // 3520 / 0.88 = 4000 exatos de tabela (10x sem juros)
    expect(pricing.listPrice).toBe(4000);
    expect(pricing.pixPrice).toBe(3520);
    expect(pricing.pixDiscountPct).toBe(12);
    expect(pricing.credit1xDiscountPct).toBe(10);
    expect(pricing.credit1xPrice).toBe(3600);
    expect(pricing.maxInstallments).toBe(10);
    expect(pricing.maxInstallmentValue).toBe(400);
    expect(pricing.installments).toHaveLength(10);

    // Verifica queda estritamente gradual de desconto de 1x (10%) até 10x (0%)
    for (let i = 1; i < pricing.installments.length; i++) {
      expect(pricing.installments[i].discountPct).toBeLessThan(
        pricing.installments[i - 1].discountPct
      );
    }
    expect(pricing.installments[9].discountPct).toBe(0);
    expect(pricing.installments[9].totalPrice).toBe(4000);
  });
});
