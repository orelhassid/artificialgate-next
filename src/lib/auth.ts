import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      // Upsert profile on first sign-in
      const { error } = await supabaseAdmin.from("profiles").upsert(
        {
          email: user.email,
          display_name: user.name ?? user.email,
          avatar_url: user.image ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "email", ignoreDuplicates: false },
      );
      if (error) console.error("Profile upsert error:", error.message);
      return true;
    },
    async session({ session }) {
      if (!session.user?.email) return session;
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("id, role, is_admin")
        .eq("email", session.user.email)
        .single();
      if (profile) {
        session.user.id = profile.id;
        session.user.role = profile.role;
        session.user.isAdmin = profile.is_admin;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
});
