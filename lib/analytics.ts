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
