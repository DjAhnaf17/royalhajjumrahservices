"use client";

import React from "react";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";

export function PriceDisplay({
  amountInInr,
  className,
}: {
  amountInInr: number;
  className?: string;
}) {
  const { currency } = useCart();
  return <span className={className}>{formatCurrency(amountInInr, currency)}</span>;
}
