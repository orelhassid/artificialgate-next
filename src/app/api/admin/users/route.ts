import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const perPage = Math.min(100, Number(searchParams.get("per_page") ?? 20));
  const search = searchParams.get("s") ?? "";
  const filterRole = searchParams.get("filter_role") ?? "";
  const from = (page - 1) * perPage;

  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .range(from, from + perPage - 1)
    .order("created_at", { ascending: false });

  if (search) query = query.ilike("email", `%${search}%`);
  if (filterRole) query = query.eq("role", filterRole);

  const { data, count, error: dbErr } = await query;
  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });

  const users = (data ?? []).map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.display_name,
    firstName: u.first_name,
    lastName: u.last_name,
    role: u.role,
    isAdmin: u.is_admin,
    avatarUrl: u.avatar_url,
    createdAt: u.created_at,
  }));

  return NextResponse.json({ users, total: count ?? 0, page, per_page: perPage, total_pages: Math.ceil((count ?? 0) / perPage) });
}
