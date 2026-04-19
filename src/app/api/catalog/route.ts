import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("visibility", "public")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ templates: data ?? [] });
}
