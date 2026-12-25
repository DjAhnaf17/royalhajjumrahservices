"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminLogin() {
  const [mode, setMode] = useState<"login" | "request" | "reset">("login");
  const [message, set] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, pending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pending(true);
    set("");
    setIsError(false);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    try {
      const { auth } = createSupabaseBrowserClient();
      if (mode === "request") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + "/admin-login",
        });
        if (error) throw error;
        set(
          "Check your email. Open the recovery link in this browser, then choose Set new password."
        );
        return;
      }
      if (mode === "reset") {
        const code = new URLSearchParams(location.search).get("code");
        if (code && (await auth.exchangeCodeForSession(code)).error)
          throw Error();
        if ((await auth.updateUser({ password })).error) throw Error();
      } else if ((await auth.signInWithPassword({ email, password })).error)
        throw Error();
      const res = await fetch("/api/admin/access");
      if (!res.ok) {
        setIsError(true);
        set("No active admin or staff access. Contact your administrator.");
        return;
      }
      location.replace("/admin");
    } catch {
      setIsError(true);
      set(
        "Unable to continue. Check your credentials or request another recovery link."
      );
    } finally {
      pending(false);
    }
  }

  return (
    <div className="relative flex min-h-[calc(100vh-140px)] items-center justify-center overflow-hidden bg-gradient-to-b from-[#0D0B09] via-[#17110C] to-[#0D0B09] px-4 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37]/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#1A120D]/90 p-7 sm:p-9 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div className="mb-7 space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#D4AF37]/20 to-[#241A13] text-[#D4AF37]">
              {mode === "login" ? (
                <ShieldCheck className="h-6 w-6" />
              ) : (
                <KeyRound className="h-6 w-6" />
              )}
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D4AF37]">
              Royal Hajj &amp; Umrah
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#F3E3B6]">
              {mode === "login"
                ? "Administration"
                : mode === "request"
                  ? "Reset Access"
                  : "Set New Password"}
            </h1>
            <p className="text-xs text-[#C9B8A3]">
              {mode === "login"
                ? "Sign in with your authorized staff or administrator account."
                : mode === "request"
                  ? "We'll send a secure recovery link to your email."
                  : "Choose a strong password for your operations account."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode !== "reset" && (
              <label className="block space-y-1.5 text-xs font-medium text-[#E9DFD0]">
                <span>Email address</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B8A3]/70" />
                  <Input
                    required
                    name="email"
                    type="email"
                    placeholder="admin@royalhajjumrah.com"
                    className="h-11 rounded-xl border-[#D4AF37]/25 bg-[#0D0B09]/70 pl-10 text-[#F5EFE6] placeholder:text-[#C9B8A3]/45 focus-visible:ring-[#D4AF37]"
                  />
                </div>
              </label>
            )}

            {mode !== "request" && (
              <label className="block space-y-1.5 text-xs font-medium text-[#E9DFD0]">
                <span>{mode === "reset" ? "New password" : "Password"}</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C9B8A3]/70" />
                  <Input
                    required
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    minLength={mode === "reset" ? 8 : 1}
                    pattern={
                      mode === "reset"
                        ? "(?=.*[A-Za-z])(?=.*[0-9]).*"
                        : undefined
                    }
                    title={
                      mode === "reset"
                        ? "Use at least 8 characters with a letter and a number."
                        : undefined
                    }
                    className="h-11 rounded-xl border-[#D4AF37]/25 bg-[#0D0B09]/70 pl-10 text-[#F5EFE6] placeholder:text-[#C9B8A3]/45 focus-visible:ring-[#D4AF37]"
                  />
                </div>
                {mode === "reset" && (
                  <span className="block pt-0.5 text-[11px] text-[#C9B8A3]/80">
                    Use at least 8 characters, including a letter and a number.
                  </span>
                )}
              </label>
            )}

            <Button
              disabled={busy}
              type="submit"
              className="mt-2 h-11 w-full rounded-xl bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] font-bold text-[#0D0B09] shadow-[0_12px_28px_-10px_rgba(212,175,55,0.55)] hover:opacity-95"
            >
              {busy
                ? "Please wait…"
                : mode === "request"
                  ? "Send recovery email"
                  : mode === "reset"
                    ? "Save password"
                    : "Sign in to Console"}
            </Button>

            {message && (
              <p
                role="status"
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed ${
                  isError
                    ? "border-red-500/35 bg-red-950/50 text-red-200"
                    : "border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F3E3B6]"
                }`}
              >
                {message}
              </p>
            )}
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-[#D4AF37]/15 pt-5 text-xs">
            {(["login", "request", "reset"] as const)
              .filter((x) => x !== mode)
              .map((x) => (
                <button
                  type="button"
                  key={x}
                  onClick={() => {
                    setMode(x);
                    set("");
                    setIsError(false);
                  }}
                  className="font-medium text-[#C9B8A3] transition-colors hover:text-[#D4AF37] cursor-pointer"
                >
                  {x === "login"
                    ? "Back to Sign in"
                    : x === "request"
                      ? "Forgot password?"
                      : "Set new password"}
                </button>
              ))}
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9B8A3]/80 transition-colors hover:text-[#F3E3B6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
