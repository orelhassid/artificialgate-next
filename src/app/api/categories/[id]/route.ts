import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/getSession";
import { createSupabaseServerClient } from "@/lib/db/supabase";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { error } = await requireSession();
  if (error) return error;

  const { name, nameEn } = await req.json();
  const supabase = createSupabaseServerClient();

  await supabase.from("categories").update({
    name: name?.trim(),
    name_en: nameEn ?? null,
  }).eq("id", id);

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return NextResponse.json({ categories: data ?? [] });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const { error } = await requireSession();
  if (error) return error;

  const { replacementCategoryId } = await req.json().catch(() => ({}));
  const supabase = createSupabaseServerClient();

  // Re-assign templates in this category to replacement
  if (replacementCategoryId) {
    await supabase
      .from("templates")
      .update({ category_id: replacementCategoryId })
      .eq("category_id", id);
  }

  await supabase.from("categories").update({ is_active: false }).eq("id", id);

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return NextResponse.json({ categories: data ?? [] });
}
