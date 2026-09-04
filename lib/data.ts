import { parse } from "csv-parse/sync";
import { inferProvince } from "@/lib/thailand";
import type { DivisionGroup, SolutionType, WorkRecord } from "@/lib/types";

const DEFAULT_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTmPpesk0sKIK5W8yIDFATdYLc35p_AfgX4rnoiN4WA_w7owxPWYWTY-tsra8CbT8qausvfumrhgR8H/pub?gid=1876663213&single=true&output=csv";

const aliases = {
  date: ["dtrain", "date", "วันที่"],
  customer: ["ชื่อลูกค้า", "customer", "customername"],
  status: ["สถานะ", "status"],
  refNo: ["refno", "เลขเวิค", "เลขเวิร์ค", "workno"],
  machines: ["จำนวนเครื่อง", "machines", "machine"],
  doors: ["จำนวนประตู", "doors", "door"],
  customerType: ["ประเภทลูกค้า", "customertype"],
  bigProduct: ["bigproduct", "big product"],
  product: ["รายการสินค้า", "product", "สินค้า"],
  division: ["division", "แผนก"],
  technician: ["ช่างหลัก", "ผู้รับผิดชอบ", "technician", "owner"],
  area: ["พื้นที่", "area", "location"],
  note: ["หมายเหตุ", "note", "remark"],
} as const;

function cleanKey(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, "").trim();
}

function findValue(row: Record<string, string>, names: readonly string[]) {
  const key = Object.keys(row).find((candidate) =>
    names.some((name) => cleanKey(candidate) === cleanKey(name)),
  );
  return key ? String(row[key] ?? "").trim() : "";
}

function parseDate(value: string) {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return "";
  const [, first, second, year] = match;
  const firstNumber = Number(first);
  const secondNumber = Number(second);
  // Prefer Thai DD/MM/YYYY for ambiguous values, but accept US MM/DD/YYYY
  // when the second number is greater than 12.
  const month = secondNumber > 12 ? firstNumber : secondNumber;
  const day = secondNumber > 12 ? secondNumber : firstNumber;
  return new Date(Number(year), month - 1, day, 12).toISOString();
}

function number(value: string) {
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeCustomerId(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function splitModels(value: string) {
  if (!value || value === "-") return [];
  return [...new Set(value.split(/[,;/\n]+/).map((item) => item.trim()).filter((item) => item && item !== "-"))];
}

function normalizeDivision(value: string): DivisionGroup {
  const normalized = value.trim().toUpperCase();
  if (normalized.startsWith("TA")) return "TA";
  if (normalized.startsWith("TS")) return "TS";
  return "ไม่ระบุ";
}

const accessProductWords = ["barrier", "turnstile", "controller", "reader", "door", "inbio", "soyal", "lpr", "vr10", "power supply"];

function inferSolutionType(product: string, bigProduct: string, machines: number, doors: number): SolutionType {
  const normalizedProduct = product.toLowerCase();
  if ((bigProduct && bigProduct !== "-") || doors > 0 || accessProductWords.some((word) => normalizedProduct.includes(word))) return "Access";
  if ((product && product !== "-") || machines > 0) return "Time Attendance";
  return "ไม่ระบุ";
}

export async function getSheetRecords(): Promise<{ records: WorkRecord[]; source: string }> {
  const source = process.env.GOOGLE_SHEET_CSV_URL || DEFAULT_SHEET_URL;
  const response = await fetch(source, {
    cache: "no-store",
    headers: { "User-Agent": "Access-Time-Analytics/1.0" },
  });

  if (!response.ok) {
    throw new Error(`Google Sheets responded with ${response.status}`);
  }

  const bytes = await response.arrayBuffer();
  const decoded = new TextDecoder("utf-8").decode(bytes);
  // Google CSV occasionally arrives with UTF-8 bytes already interpreted as Latin-1.
  const csv = /à[¸¹]/.test(decoded) ? Buffer.from(decoded, "latin1").toString("utf8") : decoded;
  const rows = parse(csv, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_column_count: true,
    trim: true,
  }) as Record<string, string>[];

  const records = rows.map((row, index) => {
    const rawDate = findValue(row, aliases.date);
    const date = parseDate(rawDate);
    const refNo = findValue(row, aliases.refNo);
    const customer = findValue(row, aliases.customer);
    const area = findValue(row, aliases.area) || "-";
    const division = findValue(row, aliases.division) || "-";
    const product = findValue(row, aliases.product) || "-";
    const bigProduct = findValue(row, aliases.bigProduct) || "-";
    const machines = number(findValue(row, aliases.machines));
    const doors = number(findValue(row, aliases.doors));
    const province = inferProvince(area);

    return {
      id: `${date || rawDate}-${refNo || customer}-${index}`,
      date,
      dateLabel: rawDate || "-",
      customerId: normalizeCustomerId(customer) || `unknown-${index}`,
      customer: customer || "ไม่ระบุลูกค้า",
      status: findValue(row, aliases.status) || "ไม่ระบุ",
      refNo: refNo || "-",
      machines,
      doors,
      customerType: findValue(row, aliases.customerType) || "-",
      bigProduct,
      product,
      division,
      technician: findValue(row, aliases.technician) || "ยังไม่ระบุ",
      area,
      province: province?.name || "ไม่ระบุ",
      region: province?.region || "ไม่ระบุ",
      divisionGroup: normalizeDivision(division),
      solutionType: inferSolutionType(product, bigProduct, machines, doors),
      scannerModels: splitModels(product),
      bigProductModels: splitModels(bigProduct),
      note: findValue(row, aliases.note),
    };
  });

  return { records, source };
}
