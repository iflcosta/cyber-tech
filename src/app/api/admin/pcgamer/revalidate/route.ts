import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthedUser } from "@/app/admin/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const { user } = await getAuthedUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  let slug = "";
  try {
    const body = (await req.json()) as { slug?: string };
    slug = String(body.slug || "").trim();
  } catch {
    // ok sem body
  }

  revalidatePath("/pcgamer");
  revalidatePath("/api/showroom");
  if (slug) {
    revalidatePath(`/pcgamer/${slug}`);
  }

  return NextResponse.json({ ok: true, revalidated: slug ? ["/pcgamer", `/pcgamer/${slug}`] : ["/pcgamer"] });
}
