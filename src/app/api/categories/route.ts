import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const { error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data, error: dbErr } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ categories: data ?? [] });
}

export async function POST(req: NextRequest) {
  const { error } = await requireSession();
  if (error) return error;

  const { name, nameEn } = await req.json();
  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const supabase = createSupabaseServerClient();
  const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  await supabase.from("categories").insert({
    name: name.trim(),
    name_en: nameEn?.trim() ?? null,
    slug: `${slug}-${Date.now()}`,
    is_active: true,
  });

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return NextResponse.json({ categories: data ?? [] }, { status: 201 });
}
