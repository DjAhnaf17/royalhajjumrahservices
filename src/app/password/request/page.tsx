"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
function RequestForm() {
  const params = useSearchParams();
  const [message, set] = useState(
      params.has("expired")
        ? "Link expired or invalid. Please request another."
        : "",
    ),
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
          const { error } = await auth.resetPasswordForEmail(
            String(data.get("email")).trim(),
            { redirectTo: location.origin + "/password/recover" },
          );
          set(
            error
              ? "Unable to send a link. Please try again later."
              : "If the account exists, open the email link in this browser.",
          );
        } catch {
          set("Could not connect. Please try again.");
        } finally {
          pending(false);
        }
      }}
    >
      <h1 className="font-serif text-3xl text-forest">Reset password</h1>
      <label className="block">
        Account email
        <Input type="email" name="email" autoComplete="email" required />
      </label>
      <Button disabled={busy} type="submit">
        Send recovery link
      </Button>
      <p role="status">{message}</p>
      <Link className="block underline" href="/login">
        Return to sign in
      </Link>
    </form>
  );
}
export default function Recovery() {
  return (
    <Suspense>
      <RequestForm />
    </Suspense>
  );
}
