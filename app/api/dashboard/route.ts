import { NextResponse } from "next/server";
import { getSheetRecords } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { records, source } = await getSheetRecords();
    return NextResponse.json(
      { records, source, rowCount: records.length, fetchedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } },
    );
  } catch (error) {
    console.error("Dashboard data fetch failed", error);
    return NextResponse.json(
      {
        error: "ไม่สามารถดึงข้อมูลจาก Google Sheets ได้ กรุณาตรวจสอบลิงก์การเผยแพร่แล้วลองใหม่",
      },
      { status: 502 },
    );
  }
}
