import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data, error: dbErr } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .or(`user_id.eq.${userId},visibility.eq.public`)
    .single();

  if (dbErr || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ template: data });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const supabase = createSupabaseServerClient();

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.title !== undefined) update.title = body.title;
  if (body.description !== undefined) update.description = body.description;
  if (body.category !== undefined) update.category = body.category;
  if (body.categoryId !== undefined) update.category_id = body.categoryId;
  if (body.iconKey !== undefined) update.icon_key = body.iconKey;
  if (body.basePrompt !== undefined) update.base_prompt = body.basePrompt;
  if (body.variables !== undefined) update.variables = body.variables;
  if (body.targetRoles !== undefined) update.target_roles = body.targetRoles;
  if (body.outputSettings !== undefined) update.output_settings = body.outputSettings;
  if (body.isPublic !== undefined) update.is_public = body.isPublic;
  if (body.visibility !== undefined) update.visibility = body.visibility;

  const { data, error: dbErr } = await supabase
    .from("templates")
    .update(update)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (dbErr || !data) return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });
  return NextResponse.json({ template: data });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { error: dbErr } = await supabase
    .from("templates")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
