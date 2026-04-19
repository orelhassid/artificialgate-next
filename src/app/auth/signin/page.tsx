"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl: "/workspace" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-[#0E0E11] dark:to-[#18181A] p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-[#18181A] rounded-2xl shadow-xl border border-slate-200 dark:border-[#27272A] p-8 space-y-6">
          {/* Logo */}
          <div className="flex flex-col items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Sparkles size={28} className="text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">ArtificialGate</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">AI Prompt Builder</p>
            </div>
          </div>

          {/* Sign in */}
          <div className="space-y-3">
            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Sign in to access your prompt builder
            </p>
            <Button
              type="button"
              className="w-full flex items-center gap-3 h-11 bg-white hover:bg-slate-50 dark:bg-[#27272A] dark:hover:bg-[#333] text-slate-900 dark:text-white border border-slate-200 dark:border-[#3F3F3F] shadow-sm"
              onClick={handleGoogleSignIn}
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden>
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              {loading ? "Signing in…" : "Continue with Google"}
            </Button>
          </div>

          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            By signing in you agree to our terms of service
          </p>
        </div>
      </div>
    </div>
  );
}
