import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { isValidSignature } from "@/lib/razorpay";

const sign = (payload: string, secret: string) =>
  crypto.createHmac("sha256", secret).update(payload).digest("hex");

describe("Razorpay signature check", () => {
  it("accepts a correct signature", () => {
    const payload = "order_123|pay_456";
    expect(isValidSignature(payload, sign(payload, "s3cret"), "s3cret")).toBe(
      true
    );
  });

  it("rejects a signature made with another secret or payload", () => {
    expect(
      isValidSignature(
        "order_123|pay_456",
        sign("order_123|pay_456", "other"),
        "s3cret"
      )
    ).toBe(false);
    expect(
      isValidSignature(
        "order_123|pay_456",
        sign("order_999|pay_456", "s3cret"),
        "s3cret"
      )
    ).toBe(false);
  });

  it("rejects malformed signatures instead of throwing", () => {
    expect(isValidSignature("x", "short", "s3cret")).toBe(false);
    expect(isValidSignature("x", "", "s3cret")).toBe(false);
  });
});
