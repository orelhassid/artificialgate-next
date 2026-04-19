import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data, error: dbErr } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ templates: data ?? [] });
}

export async function POST(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const supabase = createSupabaseServerClient();

  const { data, error: dbErr } = await supabase
    .from("templates")
    .insert({
      user_id: userId,
      title: body.title ?? "Untitled",
      description: body.description ?? "",
      category: body.category ?? "כללי",
      category_id: body.categoryId ?? null,
      icon_key: body.iconKey ?? "FileText",
      base_prompt: body.basePrompt ?? "",
      variables: body.variables ?? [],
      target_roles: body.targetRoles ?? [],
      output_settings: body.outputSettings ?? {},
      is_public: body.isPublic ?? false,
      visibility: body.visibility ?? "private",
    })
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ template: data }, { status: 201 });
}
