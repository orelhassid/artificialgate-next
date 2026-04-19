import { auth } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/db/supabase";
import { NextResponse } from "next/server";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.email) {
    return { session: null, userId: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const supabase = createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, is_admin")
    .eq("email", session.user.email)
    .single();

  if (!profile) {
    return { session: null, userId: null, error: NextResponse.json({ error: "Profile not found" }, { status: 404 }) };
  }

  return { session, userId: profile.id as string, isAdmin: !!profile.is_admin, error: null };
}

export async function requireAdmin() {
  const result = await requireSession();
  if (result.error) return result;
  if (!result.isAdmin) {
    return { ...result, error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return result;
}
