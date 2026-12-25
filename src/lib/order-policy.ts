import type { OrderStatus, PaymentStatus } from "@prisma/client";
export const transitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED", "DELIVERED"],
  RETURNED: [],
  CANCELLED: [],
  REFUNDED: [],
};
export function paymentActions(status: OrderStatus, payment: PaymentStatus) {
  if (payment === "CAPTURED" && ["RETURNED", "CANCELLED"].includes(status))
    return ["REFUNDED"];
  if (["CANCELLED", "RETURNED", "REFUNDED"].includes(status)) return [];
  if (payment === "PENDING") return ["CAPTURED", "FAILED"];
  return payment === "FAILED" ? ["CAPTURED"] : [];
}
export const ist = (date: Date | string) =>
  new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
