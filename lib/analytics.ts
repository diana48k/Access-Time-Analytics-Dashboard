import type { WorkRecord } from "@/lib/types";

export type StatusTone = "good" | "okay" | "attention" | "risk" | "neutral";

const completedWords = ["complete", "completed", "done", "finish", "closed", "เสร็จ"];
const cancelWords = ["cancel", "ยกเลิก"];
const attentionWords = ["pending", "wait", "hold", "shift", "รอ", "ติดตาม"];

export function statusTone(status: string): StatusTone {
  const normalized = status.toLowerCase();
  if (completedWords.some((word) => normalized.includes(word))) return "good";
  if (cancelWords.some((word) => normalized.includes(word))) return "risk";
  if (attentionWords.some((word) => normalized.includes(word))) return "attention";
  if (normalized === "ไม่ระบุ") return "neutral";
  return "okay";
}

export function isAttentionRecord(record: WorkRecord) {
  return statusTone(record.status) === "attention" || statusTone(record.status) === "risk" ||
    record.refNo === "-" || record.technician === "ยังไม่ระบุ" || Boolean(record.note);
}

export function summaryMetrics(records: WorkRecord[]) {
  return {
    total: records.length,
    install: records.filter((record) => record.status.toLowerCase().includes("install")).length,
    onsite: records.filter((record) => record.status.toLowerCase().includes("onsite")).length,
    canceled: records.filter((record) => statusTone(record.status) === "risk").length,
    attention: records.filter(isAttentionRecord).length,
    machines: records.reduce((sum, record) => sum + record.machines, 0),
    doors: records.reduce((sum, record) => sum + record.doors, 0),
  };
}

export function countBy(records: WorkRecord[], key: keyof WorkRecord, limit = 8) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    const value = String(record[key] || "ไม่ระบุ");
    counts.set(value, (counts.get(value) || 0) + 1);
  });
  return [...counts.entries()].map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value).slice(0, limit);
}

export function monthlyTrend(records: WorkRecord[]) {
  const months = new Map<string, number>();
  records.forEach((record) => {
    if (!record.date) return;
    const date = new Date(record.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    months.set(key, (months.get(key) || 0) + 1);
  });
  return [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-12)
    .map(([month, value]) => ({ month, value }));
}

export type QualityFilter = "" | "missingRef" | "unassigned" | "missingArea" | "missingProduct" | "zeroAssets" | "hasNote";

export function matchesQualityFilter(record: WorkRecord, filter: QualityFilter) {
  if (!filter) return true;
  if (filter === "missingRef") return record.refNo === "-";
  if (filter === "unassigned") return record.technician === "ยังไม่ระบุ";
  if (filter === "missingArea") return record.area === "-";
  if (filter === "missingProduct") return record.product === "-";
  if (filter === "zeroAssets") return record.machines === 0 && record.doors === 0;
  return Boolean(record.note);
}

export function technicianWorkload(records: WorkRecord[], limit = 10) {
  const values = new Map<string, { name: string; jobs: number; install: number; onsite: number; machines: number; doors: number }>();
  records.forEach((record) => {
    const item = values.get(record.technician) || { name: record.technician, jobs: 0, install: 0, onsite: 0, machines: 0, doors: 0 };
    item.jobs += 1;
    item.install += Number(record.status.includes("INSTALL"));
    item.onsite += Number(record.status.includes("ONSITE"));
    item.machines += record.machines;
    item.doors += record.doors;
    values.set(record.technician, item);
  });
  return [...values.values()].sort((a, b) => b.jobs - a.jobs).slice(0, limit);
}

export function divisionComparison(records: WorkRecord[]) {
  const values = new Map<string, { name: string; jobs: number; install: number; onsite: number; canceled: number; unassigned: number }>();
  records.forEach((record) => {
    const item = values.get(record.division) || { name: record.division, jobs: 0, install: 0, onsite: 0, canceled: 0, unassigned: 0 };
    item.jobs += 1;
    item.install += Number(record.status.includes("INSTALL"));
    item.onsite += Number(record.status.includes("ONSITE"));
    item.canceled += Number(record.status.includes("CANCEL"));
    item.unassigned += Number(record.technician === "ยังไม่ระบุ");
    values.set(record.division, item);
  });
  return [...values.values()].sort((a, b) => b.jobs - a.jobs);
}

export function repeatedRefNos(records: WorkRecord[], limit = 8) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    if (record.refNo !== "-") counts.set(record.refNo, (counts.get(record.refNo) || 0) + 1);
  });
  return [...counts.entries()].filter(([, value]) => value > 1)
    .map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, limit);
}

export const THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

export function isInstalled(record: WorkRecord) {
  return record.status.toUpperCase().includes("INSTALL");
}

export function availableYears(records: WorkRecord[]) {
  const years = new Set(records.flatMap((record) => record.date ? [new Date(record.date).getFullYear()] : []));
  return [...years].sort((a, b) => b - a);
}

// Opens on the newest year that has data. Years after the current one (future plans)
// are only picked when nothing earlier exists.
export function defaultYear(records: WorkRecord[], currentYear: number) {
  const years = availableYears(records);
  return years.find((year) => year <= currentYear) ?? years[0] ?? currentYear;
}

function recordsForYear(records: WorkRecord[], year: number) {
  return records.filter((record) => record.date && new Date(record.date).getFullYear() === year);
}

function emptyMonths(year: number) {
  return THAI_MONTHS.map((month, index) => ({
    month,
    monthIndex: index,
    monthKey: `${year}-${String(index + 1).padStart(2, "0")}`,
  }));
}

export function monthlyDivisionComparison(records: WorkRecord[], year: number, solutionType?: WorkRecord["solutionType"]) {
  const months = emptyMonths(year).map((month) => ({ ...month, TA: 0, TS: 0, ไม่ระบุ: 0 }));
  recordsForYear(records, year).filter(isInstalled).forEach((record) => {
    if (solutionType && record.solutionType !== solutionType) return;
    const month = months[new Date(record.date).getMonth()];
    month[record.divisionGroup] += 1;
  });
  return months;
}

export function monthlyCustomerCohorts(records: WorkRecord[], allRecords: WorkRecord[], year: number) {
  const completedHistory = allRecords.filter((record) => isInstalled(record) && record.date);
  const firstRecordByCustomer = new Map<string, WorkRecord>();
  completedHistory.forEach((record) => {
    const current = firstRecordByCustomer.get(record.customerId);
    if (!current || record.date < current.date) firstRecordByCustomer.set(record.customerId, record);
  });

  const customersByMonth = emptyMonths(year).map(() => new Map<string, WorkRecord>());
  recordsForYear(records, year).filter(isInstalled).forEach((record) => {
    customersByMonth[new Date(record.date).getMonth()].set(record.customerId, record);
  });

  return emptyMonths(year).map((month, index) => {
    let newCustomers = 0;
    let returningCustomers = 0;
    customersByMonth[index].forEach((record, customerId) => {
      const firstRecord = firstRecordByCustomer.get(customerId);
      const isKnownOld = firstRecord?.customerType.toLowerCase().includes("เก่า");
      const firstMonthKey = firstRecord?.date.slice(0, 7);
      if (!isKnownOld && firstMonthKey === month.monthKey) newCustomers += 1;
      else returningCustomers += 1;
    });
    return { ...month, ลูกค้าใหม่: newCustomers, ลูกค้าเก่า: returningCustomers };
  });
}

export type ProvinceMetric = {
  province: string;
  region: WorkRecord["region"];
  customers: number;
  jobs: number;
  records: WorkRecord[];
};

export function provinceDistribution(records: WorkRecord[], year: number) {
  const values = new Map<string, { region: WorkRecord["region"]; customers: Set<string>; records: WorkRecord[] }>();
  recordsForYear(records, year).filter(isInstalled).forEach((record) => {
    const value = values.get(record.province) || { region: record.region, customers: new Set<string>(), records: [] };
    value.customers.add(record.customerId);
    value.records.push(record);
    values.set(record.province, value);
  });
  return [...values.entries()].map(([province, value]): ProvinceMetric => ({
    province,
    region: value.region,
    customers: value.customers.size,
    jobs: value.records.length,
    records: value.records,
  })).sort((a, b) => b.customers - a.customers || b.jobs - a.jobs || a.province.localeCompare(b.province, "th"));
}

export function regionDistribution(records: WorkRecord[], year: number) {
  const provinces = provinceDistribution(records, year);
  const values = new Map<string, { customers: Set<string>; jobs: number }>();
  provinces.forEach((province) => {
    const value = values.get(province.region) || { customers: new Set<string>(), jobs: 0 };
    province.records.forEach((record) => value.customers.add(record.customerId));
    value.jobs += province.jobs;
    values.set(province.region, value);
  });
  return [...values.entries()].map(([region, value]) => ({ region, customers: value.customers.size, jobs: value.jobs }))
    .sort((a, b) => b.customers - a.customers || a.region.localeCompare(b.region, "th"));
}

export type ProductKind = "scanner" | "bigProduct";

function modelsFor(record: WorkRecord, kind: ProductKind) {
  return kind === "scanner" ? record.scannerModels : record.bigProductModels;
}

function productUnits(record: WorkRecord, kind: ProductKind) {
  if (kind === "scanner") return Math.max(0, record.machines);
  return Math.max(1, record.doors);
}

export function productAnalytics(records: WorkRecord[], year: number, kind: ProductKind) {
  const installed = recordsForYear(records, year).filter((record) => isInstalled(record) && modelsFor(record, kind).length > 0);
  const months = emptyMonths(year).map((month) => ({ ...month, units: 0, jobs: 0 }));
  const modelJobs = new Map<string, number>();
  const monthlyModelJobs = emptyMonths(year).map(() => new Map<string, number>());

  installed.forEach((record) => {
    const monthIndex = new Date(record.date).getMonth();
    months[monthIndex].units += productUnits(record, kind);
    months[monthIndex].jobs += 1;
    modelsFor(record, kind).forEach((model) => {
      modelJobs.set(model, (modelJobs.get(model) || 0) + 1);
      const values = monthlyModelJobs[monthIndex];
      values.set(model, (values.get(model) || 0) + 1);
    });
  });

  const sortModels = ([nameA, valueA]: [string, number], [nameB, valueB]: [string, number]) =>
    valueB - valueA || nameA.localeCompare(nameB, "th", { sensitivity: "base" });
  const modelBreakdown = [...modelJobs.entries()].sort(sortModels).map(([name, value]) => ({ name, value }));
  const topByMonth = monthlyModelJobs.map((values, index) => ({
    ...months[index],
    models: [...values.entries()].sort(sortModels).slice(0, 3).map(([name, value], rank) => ({ name, value, rank: rank + 1 })),
  }));

  return {
    totalUnits: months.reduce((sum, month) => sum + month.units, 0),
    totalJobs: installed.length,
    modelCount: modelJobs.size,
    months,
    modelBreakdown,
    topByMonth,
  };
}

export type FeedbackCategory = "เอกสาร/เวิร์คไม่พร้อม" | "ข้อมูลหน้างานไม่ครบ" | "เลื่อนนัด/หน้างานไม่พร้อม" | "ยกเลิกงาน" | "อุปกรณ์/สินค้า" | "การประสานงาน" | "อื่นๆ";

const feedbackRules: { name: Exclude<FeedbackCategory, "อื่นๆ">; words: string[] }[] = [
  { name: "ยกเลิกงาน", words: ["ยกเลิก", "cancel"] },
  { name: "เลื่อนนัด/หน้างานไม่พร้อม", words: ["เลื่อน", "ยังไม่พร้อม", "ไม่พร้อม", "ยังไม่เฟิร์ม", "ไม่เฟิร์ม", "นัดใหม่", "เปลี่ยนแผน"] },
  { name: "เอกสาร/เวิร์คไม่พร้อม", words: ["ส่งเวิค", "ส่งเวิร์ค", "ไม่ส่งเวิค", "ไม่ส่งเวิร์ค", "เวิคช้า", "เวิร์คช้า", "เอกสาร", " po ", "po ", " po", "ใบงาน"] },
  { name: "ข้อมูลหน้างานไม่ครบ", words: ["รูปหน้างาน", "แผนที่", "ข้อมูลแผนที่", "location", " map ", "map ", " map", "ข้อมูลหน้างาน"] },
  { name: "อุปกรณ์/สินค้า", words: ["อุปกรณ์", "เพิ่มของ", "สั่งของ", "ของเดิม", "เครื่องสแกน", "ประตู", "power", "ติดตั้งเอง"] },
  { name: "การประสานงาน", words: ["คอยตาม", "ติดต่อ", "โทรหา", "ลืมส่ง", "แจ้งเซล", "เซลให้", "คอนเฟิร์ม"] },
];

export function feedbackCategories(note: string): FeedbackCategory[] {
  const normalized = ` ${note.toLowerCase().replace(/\s+/g, " ").trim()} `;
  const matches = feedbackRules.filter((rule) => rule.words.some((word) => normalized.includes(word))).map((rule) => rule.name);
  return matches.length ? matches : ["อื่นๆ"];
}

export function feedbackAnalytics(records: WorkRecord[], year: number) {
  const issues = recordsForYear(records, year).filter((record) => record.note.trim() && record.note.trim() !== "-")
    .map((record) => ({ record, categories: feedbackCategories(record.note) }));
  const months = emptyMonths(year).map((month) => ({ ...month, issues: 0, customers: new Set<string>() }));
  const categoryCounts = new Map<FeedbackCategory, number>();
  const noteCounts = new Map<string, { note: string; count: number }>();

  issues.forEach(({ record, categories }) => {
    const month = months[new Date(record.date).getMonth()];
    month.issues += 1;
    month.customers.add(record.customerId);
    categories.forEach((category) => categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1));
    const noteKey = record.note.toLowerCase().replace(/\s+/g, " ").trim();
    const note = noteCounts.get(noteKey) || { note: record.note.trim(), count: 0 };
    note.count += 1;
    noteCounts.set(noteKey, note);
  });

  const categoryRanking = [...categoryCounts.entries()].map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "th"));
  const topNotes = [...noteCounts.values()].sort((a, b) => b.count - a.count || a.note.localeCompare(b.note, "th")).slice(0, 8);
  const monthly = months.map(({ customers, ...month }) => ({ ...month, customers: customers.size }));
  const peakMonth = [...monthly].sort((a, b) => b.issues - a.issues || a.monthIndex - b.monthIndex)[0];

  return {
    totalIssues: issues.length,
    affectedCustomers: new Set(issues.map(({ record }) => record.customerId)).size,
    categoryOccurrences: categoryRanking.reduce((sum, category) => sum + category.value, 0),
    monthly,
    categoryRanking,
    topNotes,
    issues,
    peakMonth,
  };
}
