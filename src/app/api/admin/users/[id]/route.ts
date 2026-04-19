import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { error } = await requireAdmin();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data, error: dbErr } = await supabase.from("profiles").select("*").eq("id", id).single();
  if (dbErr || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ user: { id: data.id, email: data.email, displayName: data.display_name, role: data.role, isAdmin: data.is_admin } });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();
  const supabase = createSupabaseServerClient();

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.role !== undefined) update.role = body.role;
  if (body.isAdmin !== undefined) update.is_admin = body.isAdmin;
  if (body.firstName !== undefined) update.first_name = body.firstName;
  if (body.lastName !== undefined) update.last_name = body.lastName;

  const { data, error: dbErr } = await supabase.from("profiles").update(update).eq("id", id).select().single();
  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });

  return NextResponse.json({ user: { id: data.id, email: data.email, displayName: data.display_name, role: data.role, isAdmin: data.is_admin } });
}
