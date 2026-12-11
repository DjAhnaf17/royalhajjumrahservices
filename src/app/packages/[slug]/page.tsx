import { redirect } from "next/navigation";

export default function PackageDetailRedirectPage() {
  redirect("/shop?category=travel-kits");
}
