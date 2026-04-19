import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data, error: dbErr } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (dbErr || !data) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  return NextResponse.json({
    profile: {
      id: data.id,
      email: data.email,
      displayName: data.display_name,
      firstName: data.first_name,
      lastName: data.last_name,
      role: data.role,
      avatarUrl: data.avatar_url,
      styleContextSummary: data.style_context_summary,
      onboardingComplete: data.onboarding_complete,
      isAdmin: data.is_admin,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const supabase = createSupabaseServerClient();

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.firstName !== undefined) update.first_name = body.firstName;
  if (body.lastName !== undefined) update.last_name = body.lastName;
  if (body.displayName !== undefined) update.display_name = body.displayName;
  if (body.role !== undefined) update.role = body.role;

  const { data, error: dbErr } = await supabase
    .from("profiles")
    .update(update)
    .eq("id", userId)
    .select()
    .single();

  if (dbErr) return NextResponse.json({ error: dbErr.message }, { status: 500 });

  return NextResponse.json({
    profile: {
      id: data.id,
      email: data.email,
      displayName: data.display_name,
      firstName: data.first_name,
      lastName: data.last_name,
      role: data.role,
      avatarUrl: data.avatar_url,
    },
  });
}
