"use client";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function AdminLogin() {
  const [mode, setMode] = useState<"login" | "request" | "reset">("login");
  const [message, set] = useState(""),
    [busy, pending] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pending(true);
    set("");
    const f = new FormData(e.currentTarget),
      email = String(f.get("email")),
      password = String(f.get("password"));
    try {
      const { auth } = createSupabaseBrowserClient();
      if (mode === "request") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: location.origin + "/admin-login",
        });
        if (error) throw error;
        set(
          "Check your email. Open the recovery link in this browser, then choose Set new password.",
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
        set("No active admin or staff access. Contact your administrator.");
        return;
      }
      location.replace("/admin");
    } catch {
      set(
        "Unable to continue. Check your credentials or request another recovery link.",
      );
    } finally {
      pending(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className="mx-auto my-16 max-w-md space-y-5 rounded-2xl border bg-white p-8"
    >
      <h1 className="font-serif text-3xl text-forest">Administration</h1>
      {mode !== "reset" && (
        <label className="block">
          Email
          <Input required name="email" type="email" />
        </label>
      )}
      {mode !== "request" && (
        <label className="block">
          {mode === "reset" ? "New password" : "Password"}
          <Input
            required
            name="password"
            type="password"
            minLength={mode === "reset" ? 8 : 1}
            pattern={
              mode === "reset" ? "(?=.*[A-Za-z])(?=.*[0-9]).*" : undefined
            }
            title={
              mode === "reset"
                ? "Use at least 8 characters with a letter and a number."
                : undefined
            }
          />
          {mode === "reset" && (
            <span className="text-sm">
              Use at least 8 characters, including a letter and a number.
            </span>
          )}
        </label>
      )}
      <Button disabled={busy} type="submit">
        {mode === "request"
          ? "Send recovery email"
          : mode === "reset"
            ? "Save password"
            : "Sign in"}
      </Button>
      <p role="status">{message}</p>
      <div className="flex flex-wrap gap-4 text-sm underline">
        {(["login", "request", "reset"] as const)
          .filter((x) => x !== mode)
          .map((x) => (
            <button
              type="button"
              key={x}
              onClick={() => {
                setMode(x);
                set("");
              }}
            >
              {x === "login"
                ? "Sign in"
                : x === "request"
                  ? "Forgot password?"
                  : "Set new password"}
            </button>
          ))}
      </div>
    </form>
  );
}
