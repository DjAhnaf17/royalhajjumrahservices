"use client";
import { createContext, useContext } from "react";
import { siteConfig } from "@/config/site";
const NumberContext = createContext(siteConfig.whatsappNumber);
export function StoreContact({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <NumberContext.Provider value={number}>{children}</NumberContext.Provider>
  );
}
export function useStoreContact() {
  return { ...siteConfig, whatsappNumber: useContext(NumberContext) };
}
