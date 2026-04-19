import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

export async function GET() {
  const { userId, error } = await requireSession();
  if (error) return error;

  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("preferences")
    .select("*")
    .eq("user_id", userId)
    .single();

  return NextResponse.json({
    preferences: {
      version: "1.0.0",
      theme: data?.theme ?? "light",
      language: data?.language ?? "he",
      animationsEnabled: data?.animations_enabled ?? true,
    },
  });
}

export async function POST(req: NextRequest) {
  const { userId, error } = await requireSession();
  if (error) return error;

  const body = await req.json();
  const supabase = createSupabaseServerClient();

  const update: Record<string, unknown> = { user_id: userId, updated_at: new Date().toISOString() };
  if (body.theme) update.theme = body.theme;
  if (body.language) update.language = body.language;
  if (body.animationsEnabled !== undefined) update.animations_enabled = body.animationsEnabled;

  await supabase.from("preferences").upsert(update, { onConflict: "user_id" });

  const { data } = await supabase
    .from("preferences")
    .select("*")
    .eq("user_id", userId)
    .single();

  return NextResponse.json({
    preferences: {
      version: "1.0.0",
      theme: data?.theme ?? "light",
      language: data?.language ?? "he",
      animationsEnabled: data?.animations_enabled ?? true,
    },
  });
}
