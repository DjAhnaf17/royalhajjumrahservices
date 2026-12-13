import { revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG } from "@/services/catalog.service";

/** Clear cached catalog data right away so admin edits show on the next request. */
export function revalidateCatalog() {
  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
}
