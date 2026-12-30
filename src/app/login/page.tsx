"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      const destination=new URLSearchParams(window.location.search).get("redirect")??"";
      router.push(destination==="/admin"||/^\/products\/[a-z0-9-]+(?:\?option=[a-zA-Z0-9_-]+)?$/.test(destination)?destination:"/account")
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Supabase Auth is not configured yet in environment variables.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory py-16 lg:py-24">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-3xl border border-border bg-white p-8 shadow-lg space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Pilgrim Portal
            </span>
            <h1 className="font-serif text-3xl font-bold text-forest">
              Sign In to Your Account
            </h1>
            <p className="text-xs text-muted-foreground">
              Manage your orders, booking inquiries, and saved essentials.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
          <Link href="/password/request" className="block text-center text-sm font-medium text-emerald-deep underline">Forgot password?</Link>

          <p className="text-center text-xs text-muted-foreground">
            New to Royal Hajj &amp; Umrah?{" "}
            <Link
              href="/register"
              className="font-semibold text-emerald-deep hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
