import type { Address } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveAccount } from "./actions";
export function AddressBook({ addresses }: { addresses: Address[] }) {
  return (
    <section className="rounded-2xl border border-border bg-white p-6 space-y-4">
      <h2 className="font-serif text-2xl font-semibold text-forest">
        Delivery addresses
      </h2>
      {[...addresses, undefined].map((a) => (
        <details
          key={a?.id ?? "new"}
          className="rounded-xl border border-border p-4"
        >
          <summary className="cursor-pointer font-medium text-forest">
            {a ? (
              <>
                {a.fullName} · {a.addressLine1}, {a.city} {a.postalCode}{" "}
                {a.isDefault && (
                  <span className="text-gold-dark"> · Default</span>
                )}
              </>
            ) : (
              "+ Add an Indian delivery address"
            )}
          </summary>
          <form
            action={saveAccount}
            className="grid gap-4 mt-5 sm:grid-cols-2 text-sm"
          >
            <input type="hidden" name="action" value="address" />
            {a && <input type="hidden" name="id" value={a.id} />}
            {(
              [
                "fullName",
                "phone",
                "addressLine1",
                "addressLine2",
                "city",
                "state",
                "postalCode",
              ] as const
            ).map((k, i) => (
              <label key={k}>
                {
                  [
                    "Recipient",
                    "Phone",
                    "Street address",
                    "Landmark (optional)",
                    "City",
                    "State",
                    "PIN code",
                  ][i]
                }
                <Input
                  name={k}
                  required={k !== "addressLine2"}
                  defaultValue={a?.[k] ?? ""}
                  pattern={k === "postalCode" ? "[1-9][0-9]{5}" : undefined}
                />
              </label>
            ))}
            <label className="self-center">
              <input
                type="checkbox"
                name="isDefault"
                defaultChecked={a?.isDefault ?? !addresses.length}
                disabled={a?.isDefault}
              />{" "}
              Default for checkout
            </label>
            <Button type="submit">Save address</Button>
          </form>
          {a && (
            <details className="mt-4">
              <summary className="text-sm text-red-800 cursor-pointer">
                Remove address
              </summary>
              <form action={saveAccount} className="pt-3">
                <input type="hidden" name="id" value={a.id} />
                <Button
                  type="submit"
                  name="action"
                  value="remove"
                  variant="outline"
                >
                  Confirm removal
                </Button>
              </form>
            </details>
          )}
        </details>
      ))}
    </section>
  );
}
