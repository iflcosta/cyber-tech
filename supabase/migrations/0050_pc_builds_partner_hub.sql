-- 0050_pc_builds_partner_hub.sql
-- Módulo 100% ISOLADO para a parceria PC Gamer (Iago × Felipe).
-- Não toca em stock_items, sales, cash_sessions, DRE ou commission_ledger da loja.

CREATE TABLE IF NOT EXISTS public.pc_builds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'recipe'
    CHECK (status IN ('recipe', 'buying', 'building', 'published', 'sold')),
  tier text NOT NULL DEFAULT 'gamer'
    CHECK (tier IN ('gamer', 'workstation', 'office')),

  -- Exibição pública (/pcgamer e /pcgamer/[sku])
  title text NOT NULL,
  subtitle text,
  cpu_spec text NOT NULL DEFAULT '',
  gpu_spec text NOT NULL DEFAULT '',
  motherboard_spec text,
  ram_spec text NOT NULL DEFAULT '',
  storage_spec text NOT NULL DEFAULT '',
  psu_spec text NOT NULL DEFAULT '',
  case_spec text NOT NULL DEFAULT '',
  cooler_spec text,
  fps_summary text,
  runs_tags text[] NOT NULL DEFAULT ARRAY['CS2', 'Valorant', 'GTA V / RP', 'Fortnite', 'Warzone']::text[],
  photos text[] NOT NULL DEFAULT '{}'::text[],
  whatsapp_override text,

  -- Interno da parceria (NUNCA exposto para anon)
  parts jsonb NOT NULL DEFAULT '[]'::jsonb,
  serials_photo text,
  extra_cost numeric(10,2) NOT NULL DEFAULT 0,
  total_cost numeric(10,2) NOT NULL DEFAULT 0,
  price_pix numeric(10,2) NOT NULL DEFAULT 0,
  notes text,

  -- Caderninho de venda & comissão da parceria (isolado do DRE da loja)
  commission_mode text NOT NULL DEFAULT 'profit_pct'
    CHECK (commission_mode IN ('profit_pct', 'pix_pct', 'fixed')),
  commission_rate numeric(10,2) NOT NULL DEFAULT 20,
  sold_at timestamptz,
  sold_payment_method text,
  sold_gross_amount numeric(10,2),
  sold_net_amount numeric(10,2),
  sold_buyer_name text,
  commission_amount numeric(10,2),
  commission_paid boolean NOT NULL DEFAULT false,
  commission_paid_at timestamptz,
  marketplace_paused boolean NOT NULL DEFAULT false,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pc_builds_status ON public.pc_builds (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pc_builds_slug ON public.pc_builds (slug);

-- Trigger de updated_at
CREATE OR REPLACE FUNCTION public.touch_pc_builds_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_pc_builds_updated_at ON public.pc_builds;
CREATE TRIGGER trg_pc_builds_updated_at
  BEFORE UPDATE ON public.pc_builds
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_pc_builds_updated_at();

-- RLS: somente usuários autenticados do /admin leem e editam dados completos (custos, seriais, comissões)
ALTER TABLE public.pc_builds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pc_builds_auth_all" ON public.pc_builds;
CREATE POLICY "pc_builds_auth_all"
  ON public.pc_builds
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RPC pública segura (SECURITY DEFINER): expõe SOMENTE campos públicos da vitrine /pcgamer
-- Jamais retorna total_cost, parts, serials_photo, commission_amount ou sold_buyer_name.
CREATE OR REPLACE FUNCTION public.get_public_pc_builds()
RETURNS TABLE (
  id uuid,
  sku text,
  slug text,
  status text,
  tier text,
  title text,
  subtitle text,
  cpu_spec text,
  gpu_spec text,
  motherboard_spec text,
  ram_spec text,
  storage_spec text,
  psu_spec text,
  case_spec text,
  cooler_spec text,
  fps_summary text,
  runs_tags text[],
  photos text[],
  price_pix numeric,
  whatsapp_override text,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.id,
    b.sku,
    b.slug,
    b.status,
    b.tier,
    b.title,
    b.subtitle,
    b.cpu_spec,
    b.gpu_spec,
    b.motherboard_spec,
    b.ram_spec,
    b.storage_spec,
    b.psu_spec,
    b.case_spec,
    b.cooler_spec,
    b.fps_summary,
    b.runs_tags,
    b.photos,
    b.price_pix,
    b.whatsapp_override,
    b.created_at
  FROM public.pc_builds b
  WHERE b.status IN ('published', 'sold')
  ORDER BY
    CASE WHEN b.status = 'published' THEN 0 ELSE 1 END,
    b.created_at DESC;
$$;

REVOKE ALL ON FUNCTION public.get_public_pc_builds() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_pc_builds() TO anon, authenticated;

-- Bucket público de fotos da vitrine PC Gamer
INSERT INTO storage.buckets (id, name, public)
VALUES ('pcgamer-photos', 'pcgamer-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "pcgamer_photos_public_read" ON storage.objects;
CREATE POLICY "pcgamer_photos_public_read"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'pcgamer-photos');

DROP POLICY IF EXISTS "pcgamer_photos_auth_insert" ON storage.objects;
CREATE POLICY "pcgamer_photos_auth_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'pcgamer-photos');

DROP POLICY IF EXISTS "pcgamer_photos_auth_update" ON storage.objects;
CREATE POLICY "pcgamer_photos_auth_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'pcgamer-photos')
  WITH CHECK (bucket_id = 'pcgamer-photos');

DROP POLICY IF EXISTS "pcgamer_photos_auth_delete" ON storage.objects;
CREATE POLICY "pcgamer_photos_auth_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'pcgamer-photos');
