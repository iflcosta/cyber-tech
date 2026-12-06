import { NextResponse } from "next/server";
import { getShowroomPCs, type ShowroomPC } from "@/lib/showroom";

export const dynamic = "force-dynamic";

export type { ShowroomPC };

export async function GET() {
  const result = await getShowroomPCs();
  return NextResponse.json(result);
}
