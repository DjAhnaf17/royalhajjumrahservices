"use client";
import Link from "next/link";
import { useState } from "react";
export function CustomerFeedback({
  productId,
  variantId,
}: {
  productId?: string;
  variantId?: string;
}) {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [login, setLogin] = useState(false);
  async function send(body: object) {
    setBusy(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setLogin(res.status === 401);
      setMessage((await res.json()).message);
    } catch {
      setMessage("Could not save your request. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rounded-2xl border border-forest/15 bg-white p-5 text-sm">
      {variantId ? (
        <>
          <p>Get a one-time email for this option at your account address.</p>
          <button
            disabled={busy}
            className="mt-3 rounded-xl bg-forest px-4 py-2 text-white"
            onClick={() => send({ action: "subscribe", variantId })}
          >
            Notify me when available
          </button>
          <button
            disabled={busy}
            className="ml-3 underline"
            onClick={() => send({ action: "unsubscribe", variantId })}
          >
            Cancel alert
          </button>
        </>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            void send({
              action: "review",
              productId,
              rating: Number(data.get("rating")),
              comment: data.get("comment"),
            });
          }}
        >
          <strong>Review a delivered purchase</strong>
          <label>
            Rating{" "}
            <select name="rating" className="rounded-lg border p-2">
              {[5, 4, 3, 2, 1].map((i) => (
                <option key={i} value={i}>
                  {i} / 5
                </option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Your review"
            className="rounded-lg border p-3"
            placeholder="What did you think of this product?"
            required
            minLength={3}
            maxLength={1000}
            name="comment"
          />
          <button
            disabled={busy}
            className="w-fit rounded-xl bg-forest px-4 py-2 text-white"
          >
            Submit review
          </button>
        </form>
      )}
      <p role="status" className="mt-2">
        {message}{" "}
        {login && (
          <Link
            className="underline"
            href={
              "/login?redirect=" +
              encodeURIComponent(
                window.location.pathname +
                  (variantId ? "?option=" + variantId : ""),
              )
            }
          >
            Sign in
          </Link>
        )}
      </p>
    </div>
  );
}
