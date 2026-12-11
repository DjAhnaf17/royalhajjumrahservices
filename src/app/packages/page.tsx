import { redirect } from "next/navigation";

export default function PackagesRedirectPage() {
  redirect("/shop?category=travel-kits");
}
