import { redirect } from "next/navigation";
import { getAuthedProfile } from "@/app/admin/lib/auth";
import type { PcBuildRecord } from "@/lib/pcBuilds";
import PcGamerAdminClient, { type PcGamerLeadRow } from "./PcGamerAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPcGamerPage() {
  const { supabase, user } = await getAuthedProfile();
  if (!user) redirect("/admin/login");

  // Consulta isolada da nova tabela pc_builds (com guarda amigável se a migration 0050 ainda não rodou)
  const { data: buildsRaw, error: buildsErr } = await supabase
    .from("pc_builds")
    .select("*")
    .order("created_at", { ascending: false });

  const migrationMissing = Boolean(
    buildsErr &&
      (buildsErr.code === "42P01" ||
        buildsErr.message?.includes("pc_builds") ||
        buildsErr.message?.includes("schema cache"))
  );

  const builds: PcBuildRecord[] = Array.isArray(buildsRaw)
    ? (buildsRaw as unknown as PcBuildRecord[])
    : [];

  // Cliques/leads recentes vindos de /api/pcgamer-lead (salvos em contact_leads)
  const { data: leadsRaw } = await supabase
    .from("contact_leads")
    .select("id, name, message, created_at")
    .ilike("name", "PC Gamer%")
    .order("created_at", { ascending: false })
    .limit(25);

  const recentLeads: PcGamerLeadRow[] = Array.isArray(leadsRaw)
    ? (leadsRaw as PcGamerLeadRow[])
    : [];

  return (
    <PcGamerAdminClient
      initialBuilds={builds}
      recentLeads={recentLeads}
      migrationMissing={migrationMissing}
    />
  );
}
