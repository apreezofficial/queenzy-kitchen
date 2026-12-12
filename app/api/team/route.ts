import { NextResponse } from "next/server";
import { laravelOn, lvStaffCreate, lvStaffList } from "@/lib/laravel";

const demo = () => NextResponse.json({ error: "Managing staff needs the Laravel backend." }, { status: 501 });

export async function GET() {
  return laravelOn() ? lvStaffList() : demo();
}
export async function POST(req: Request) {
  return laravelOn() ? lvStaffCreate(await req.json().catch(() => ({}))) : demo();
}
