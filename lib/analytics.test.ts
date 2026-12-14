import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultYear,
  feedbackAnalytics,
  feedbackCategories,
  monthlyCustomerCohorts,
  monthlyDivisionComparison,
  productAnalytics,
  provinceDistribution,
} from "./analytics.ts";
import { inferProvince, THAILAND_PROVINCES } from "./thailand.ts";
import type { WorkRecord } from "./types.ts";

function record(overrides: Partial<WorkRecord> = {}): WorkRecord {
  return {
    id: "1",
    date: "2026-01-15T12:00:00.000Z",
    dateLabel: "15/1/2026",
    customerId: "customer-a",
    customer: "Customer A",
    status: "INSTALL",
    refNo: "WR-1",
    machines: 1,
    doors: 0,
    customerType: "ลูกค้าใหม่ (New)",
    bigProduct: "-",
    product: "XFace",
    division: "TA(3)",
    technician: "Technician",
    area: "กรุงเทพมหานคร",
    province: "กรุงเทพมหานคร",
    region: "ภาคกลาง",
    divisionGroup: "TA",
    solutionType: "Time Attendance",
    scannerModels: ["XFace"],
    bigProductModels: [],
    note: "",
    ...overrides,
  };
}

test("monthly TA/TS comparison always returns 12 months and counts INSTALL only", () => {
  const values = monthlyDivisionComparison([
    record(),
    record({ id: "2", divisionGroup: "TS", division: "TS(4)" }),
    record({ id: "3", status: "OFFICE" }),
    record({ id: "4", date: "2026-03-10T12:00:00.000Z", divisionGroup: "ไม่ระบุ" }),
  ], 2026);
  assert.equal(values.length, 12);
  assert.deepEqual({ TA: values[0].TA, TS: values[0].TS, unknown: values[0]["ไม่ระบุ"] }, { TA: 1, TS: 1, unknown: 0 });
  assert.equal(values[1].TA + values[1].TS + values[1]["ไม่ระบุ"], 0);
  assert.equal(values[2]["ไม่ระบุ"], 1);
});

test("customer cohorts de-duplicate monthly jobs and retain known returning customers", () => {
  const firstNew = record({ id: "new-1", customerId: "new", date: "2026-01-03T12:00:00.000Z" });
  const duplicateNew = record({ id: "new-2", customerId: "new", date: "2026-01-20T12:00:00.000Z" });
  const returningLater = record({ id: "new-3", customerId: "new", date: "2026-02-02T12:00:00.000Z", customerType: "ลูกค้าเก่า" });
  const knownOld = record({ id: "old-1", customerId: "old", customerType: "ลูกค้าเก่า", date: "2026-01-08T12:00:00.000Z" });
  const rows = [firstNew, duplicateNew, returningLater, knownOld];
  const values = monthlyCustomerCohorts(rows, rows, 2026);
  assert.deepEqual({ new: values[0]["ลูกค้าใหม่"], returning: values[0]["ลูกค้าเก่า"] }, { new: 1, returning: 1 });
  assert.deepEqual({ new: values[1]["ลูกค้าใหม่"], returning: values[1]["ลูกค้าเก่า"] }, { new: 0, returning: 1 });
});

test("scanner analytics sums units, returns zero months, and top three use name tie-break", () => {
  const rows = [
    record({ id: "a", product: "Zulu", scannerModels: ["Zulu"], machines: 3 }),
    record({ id: "b", product: "Alpha", scannerModels: ["Alpha"], machines: 2 }),
    record({ id: "c", product: "Beta", scannerModels: ["Beta"], machines: 1 }),
    record({ id: "d", product: "Gamma", scannerModels: ["Gamma"], machines: 1 }),
  ];
  const values = productAnalytics(rows, 2026, "scanner");
  assert.equal(values.totalUnits, 7);
  assert.equal(values.months.length, 12);
  assert.equal(values.months[1].units, 0);
  assert.deepEqual(values.topByMonth[0].models.map((item) => item.name), ["Alpha", "Beta", "Gamma"]);
});

test("province mapping covers 77 provinces and keeps unknown records in totals", () => {
  assert.equal(THAILAND_PROVINCES.length, 77);
  assert.equal(inferProvince("233 ถ. ศรีนครินทร์ อำเภอเมืองสมุทรปราการ")?.name, "สมุทรปราการ");
  assert.equal(inferProvince("รามอินทรา 23")?.name, "กรุงเทพมหานคร");
  const values = provinceDistribution([
    record(),
    record({ id: "unknown", customerId: "customer-b", province: "ไม่ระบุ", region: "ไม่ระบุ", area: "-" }),
  ], 2026);
  assert.equal(values.reduce((sum, item) => sum + item.jobs, 0), 2);
  assert.equal(values.find((item) => item.province === "ไม่ระบุ")?.customers, 1);
});

test("feedback category detection supports multiple problems in one note", () => {
  const categories = feedbackCategories("ส่งเวิร์คช้า ไม่มีรูปหน้างาน ต้องคอยตามเซล");
  assert.deepEqual(categories, ["เอกสาร/เวิร์คไม่พร้อม", "ข้อมูลหน้างานไม่ครบ", "การประสานงาน"]);
  assert.deepEqual(feedbackCategories("ลูกค้าขอคำแนะนำเพิ่มเติม"), ["อื่นๆ"]);
});

test("feedback analytics counts issue jobs once and returns all 12 months", () => {
  const values = feedbackAnalytics([
    record({ id: "feedback-1", note: "ยกเลิกงาน เพราะหน้างานไม่พร้อม" }),
    record({ id: "feedback-2", customerId: "customer-b", note: "ไม่มีรูปหน้างาน" }),
    record({ id: "feedback-3", customerId: "customer-b", date: "2026-02-10T12:00:00.000Z", note: "ไม่มีรูปหน้างาน" }),
    record({ id: "empty-note", note: "-" }),
    record({ id: "other-year", date: "2025-01-01T12:00:00.000Z", note: "ยกเลิกงาน" }),
  ], 2026);

  assert.equal(values.totalIssues, 3);
  assert.equal(values.affectedCustomers, 2);
  assert.equal(values.monthly.length, 12);
  assert.equal(values.monthly[0].issues, 2);
  assert.equal(values.monthly[1].issues, 1);
  assert.equal(values.monthly[11].issues, 0);
  assert.equal(values.topNotes[0].count, 2);
  assert.ok(values.categoryOccurrences > values.totalIssues);
});

test("default year follows the newest data without jumping to future plans", () => {
  const in2025 = record({ date: "2025-06-10T12:00:00.000Z" });
  const in2026 = record({ date: "2026-06-10T12:00:00.000Z" });
  const planned2027 = record({ date: "2027-02-10T12:00:00.000Z" });
  assert.equal(defaultYear([in2025, in2026, planned2027], 2026), 2026);
  assert.equal(defaultYear([in2025, in2026], 2027), 2026);
  assert.equal(defaultYear([planned2027], 2026), 2027);
  assert.equal(defaultYear([record({ date: "" })], 2026), 2026);
  assert.equal(defaultYear([], 2026), 2026);
});
