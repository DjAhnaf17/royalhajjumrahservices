import { slugify, type Draft } from "./store";
export type Preview = Draft & {
  row: number;
  reported: number | null;
  unit: string;
  notes: string;
  selected: boolean;
};
const clean = (x: unknown) =>
  String(x ?? "")
    .trim()
    .replace(/\s+/g, " ");
function numeric(x: unknown) {
  const raw = clean(x);
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw)) return null;
  return Number(raw.replaceAll(",", ""));
}
export function previewRows(rows: unknown[][]): Preview[] {
  const first = rows.findIndex((r) =>
    r.some((x) =>
      ["ITEM DESCRIPTION", "PRODUCT NAME", "NAME"].includes(
        clean(x).toUpperCase(),
      ),
    ),
  );
  if (first < 0)
    throw Error("Missing item description or product name header.");
  const heads = rows[first].map((x) =>
    clean(x).toUpperCase().replaceAll(".", ""),
  );
  const index = (...names: string[]) =>
    heads.findIndex((x) => names.includes(x));
  const description = index("ITEM DESCRIPTION", "NAME", "PRODUCT NAME");
  const rate = index("RATE", "PRICE", "SELLING PRICE"),
    qty = index("QTY", "QUANTITY", "STOCK"),
    mrp = index("MRP"),
    cost = index("COST"),
    code = index("SKU");
  if (rate < 0 || qty < 0)
    throw Error("Include Qty and Rate or Price columns.");
  const result: Preview[] = [];
  const seen = new Map<string, Preview>();
  for (let i = first + 1; i < rows.length; i++) {
    const row = rows[i],
      raw = String(row[description] ?? "");
    if (/^TOTAL AMOUNT ON/i.test(raw.trim())) break;
    if (
      /^STOCK & RATES STATEMENT$/i.test(clean(raw)) ||
      !clean(raw) ||
      clean(raw).toUpperCase() === heads[description] ||
      (!clean(row[qty]) && !clean(row[rate]))
    )
      continue;
    const fixed =
      heads[description] === "ITEM DESCRIPTION" &&
      raw.length > 30 &&
      raw[29] === " ";
    const name = clean(fixed ? raw.slice(0, 30) : raw);
    const unit = fixed ? clean(raw.slice(30)) : "";
    const reported = numeric(row[qty]),
      price = numeric(row[rate]) ?? 0,
      original = numeric(row[mrp]);
    const notes: string[] = [];
    if (reported === null || !Number.isInteger(reported))
      notes.push("Check quantity");
    if (price <= 0) notes.push("Check price");
    if (!original || original < price) notes.push("Check MRP");
    if (
      numeric(row[cost]) === null ||
      Number(row[cost]) <= 0 ||
      Number(row[cost]) >= price
    )
      notes.push("Check cost");
    const key = slugify(name).replaceAll("-", "");
    const prior = seen.get(key);
    if (prior) {
      notes.push("Similar name");
      prior.notes += " • Similar name";
      prior.selected = false;
    }
    const item = {
      row: i + 1,
      name,
      unit,
      sku:
        clean(row[code]) ||
        "RHU-" + (slugify(name).toUpperCase().slice(0, 65) || "ITEM"),
      reported,
      quantity: 0,
      price,
      mrp: original && original >= price ? original : null,
      cost: numeric(row[cost]) || null,
      threshold: 5,
      notes: notes.join(" • "),
      selected: false,
    };
    seen.set(key, item);
    result.push(item);
  }
  if (!result.length || result.length > 1000)
    throw Error("Choose a worksheet with 1–1,000 items.");
  return result;
}
export async function readStock(file: File) {
  if (file.size > 4000000) throw Error("Choose a spreadsheet under 4 MB.");
  const XLSX = await import("@e965/xlsx");
  const book = XLSX.read(await file.arrayBuffer(), {
    type: "array",
    sheets: 0,
    sheetRows: 2001,
    cellFormula: false,
  });
  const sheet = book.Sheets[book.SheetNames[0]];
  const range = XLSX.utils.decode_range(sheet?.["!ref"] || "A1");
  if (range.e.r >= 2000 || range.e.c > 60)
    throw Error("Choose a smaller sheet.");
  return previewRows(
    XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      blankrows: true,
      defval: null,
    }),
  );
}
