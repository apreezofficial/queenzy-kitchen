import { NextResponse } from "next/server";
import { laravelOn, lvStaffUpdate } from "@/lib/laravel";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!laravelOn()) return NextResponse.json({ error: "Managing staff needs the Laravel backend." }, { status: 501 });
  const { id } = await params;
  return lvStaffUpdate(id, await req.json().catch(() => ({})));
}
