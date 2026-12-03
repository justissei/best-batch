import { NextResponse } from "next/server";
import { branches } from "@/data/branches";

/**
 * Endpoint API ringan untuk verifikasi status layanan dan daftar cabang aktif.
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    brand: "BEST BATCH",
    activeBranches: branches.map((b) => ({
      id: b.id,
      name: b.name,
      whatsapp: b.whatsapp,
    })),
  });
}