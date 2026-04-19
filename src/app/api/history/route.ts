import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const perPage = Math.min(100, Number(searchParams.get("per_page") ?? 50));
  const from = (page - 1) * perPage;

  const supabase = createSupabaseServerClient();
  const { data, count, error: dbErr } = await supabase
    .from("generation_history")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(from, from + perPage - 1);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });

  const history = (data ?? []).map((row) => ({
    id: row.id,
    templateId: row.template_id,
    templateTitle: row.template_title,
    prompt: row.prompt,
    output: row.output,
    imageUrl: row.image_url,
    timestamp: new Date(row.created_at).getTime(),
    createdAt: row.created_at,
  }));

  return NextResponse.json({ history, total: count ?? 0, page, per_page: perPage });
}

export async function DELETE() {
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  await supabase.from("generation_history").delete().eq("user_id", userId);

  return NextResponse.json({ success: true });
}
