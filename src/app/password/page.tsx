"use client";
import { useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function Password() {
  const [message, set] = useState(""),
    [busy, pending] = useState(false);
  return (
    <form
      className="mx-auto max-w-md my-16 p-7 rounded-2xl border bg-white space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        pending(true);
        set("");
        try {
          const { auth } = createSupabaseBrowserClient();
          const password = String(data.get("password"));
          if (password !== data.get("confirm")) {
            set("Passwords must match.");
            return;
          }
          const { error } = await auth.updateUser({ password });
          if (error) {
            set(
              "Could not change the password. Request a new link or use a different password.",
            );
            return;
          }
          location.replace("/account?result=password");
        } catch {
          set("Could not connect. Please try again.");
        } finally {
          pending(false);
        }
      }}
    >
      <h1 className="font-serif text-3xl text-forest">Change password</h1>
      <label className="block">
        New password
        <Input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          pattern="(?=.*[A-Za-z])(?=.*[0-9]).*"
          required
        />
      </label>
      <p className="text-sm">
        Use at least eight characters with a letter and a number.
      </p>
      <label className="block">
        Confirm new password
        <Input
          type="password"
          name="confirm"
          autoComplete="new-password"
          required
        />
      </label>
      <Button disabled={busy} type="submit">
        Save new password
      </Button>
      <p role="status">{message}</p>
      <Link className="block underline" href="/password/request">
        Request a recovery link
      </Link>
    </form>
  );
}
