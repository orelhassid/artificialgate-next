import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("output_instruction_catalog")
    .select("catalog")
    .order("updated_at", { ascending: false })
    .limit(1)
    .single();

  return NextResponse.json({ catalog: data?.catalog ?? null });
}

export async function PUT(req: NextRequest) {
  const { userId, error } = await requireAdmin();
  if (error) return error;

  const { catalog } = await req.json();
  const supabase = createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("output_instruction_catalog")
    .select("id")
    .limit(1)
    .single();

  if (existing?.id) {
    await supabase
      .from("output_instruction_catalog")
      .update({ catalog, updated_at: new Date().toISOString(), updated_by: userId })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("output_instruction_catalog")
      .insert({ catalog, updated_by: userId });
  }

  return NextResponse.json({ catalog });
}
