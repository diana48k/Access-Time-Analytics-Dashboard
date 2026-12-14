"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";
import { AlertsAndLatest } from "@/components/alerts";
import { Charts } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { FeedbackView } from "@/components/feedback-view";
import { FilterBar, type Filters, type SavedView } from "@/components/filter-bar";
import { Header } from "@/components/header";
import { InstallationAnalytics } from "@/components/installation-analytics";
import { AlertsView, SettingsView, SourceView, TeamView } from "@/components/menu-views";
import { OperationalInsights } from "@/components/operational-insights";
import { ProductAnalyticsView } from "@/components/product-analytics";
import { Sidebar, type ViewId } from "@/components/sidebar";
import { SummaryCards, type SummaryDrilldown } from "@/components/summary-cards";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { availableYears, defaultYear, matchesQualityFilter, type QualityFilter } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const currentYear = new Date().getFullYear();
const emptyFilters: Filters = { search: "", status: "", technician: "", year: "", from: "", to: "", quality: "" };
const emptyRecords: never[] = [];
const savedViewsKey = "access-time-saved-views";
const validViews: ViewId[] = ["overview", "analytics", "scanner-products", "big-products", "feedback", "records", "team", "source", "alerts", "settings"];
const validQuality: QualityFilter[] = ["", "missingRef", "unassigned", "missingArea", "missingProduct", "zeroAssets", "hasNote"];
const filterKeys: (keyof Filters)[] = ["search", "status", "technician", "year", "from", "to", "quality"];
const exportColumns: { key: keyof WorkRecord; label: string }[] = [
  { key: "dateLabel", label: "วันที่" },
  { key: "customer", label: "ลูกค้า" },
  { key: "status", label: "สถานะ" },
  { key: "refNo", label: "RefNo" },
  { key: "machines", label: "เครื่อง" },
  { key: "doors", label: "ประตู" },
  { key: "customerType", label: "ประเภทลูกค้า" },
  { key: "bigProduct", label: "Big Product" },
  { key: "product", label: "สินค้า" },
  { key: "division", label: "Division" },
  { key: "divisionGroup", label: "กลุ่ม TA/TS" },
  { key: "solutionType", label: "ประเภทงาน" },
  { key: "technician", label: "ช่างหลัก" },
  { key: "area", label: "พื้นที่" },
  { key: "province", label: "จังหวัด" },
  { key: "region", label: "ภาค" },
  { key: "note", label: "หมายเหตุ" },
];

const viewInfo: Record<ViewId, { title: string; subtitle: string }> = {
  overview: { title: "ภาพรวม", subtitle: "สรุปสถานการณ์งานติดตั้ง บริการ และรายการล่าสุด" },
  analytics: { title: "วิเคราะห์งาน", subtitle: "วิเคราะห์คุณภาพข้อมูล ภาระงาน ทีม ลูกค้า พื้นที่ และแนวโน้ม" },
  "scanner-products": { title: "Scanner Products", subtitle: "จำนวนเครื่อง รุ่นที่ติดตั้ง และรุ่นยอดนิยมรายเดือน" },
  "big-products": { title: "Big Products", subtitle: "จำนวน Big Product รายเดือนและรายละเอียดตามรุ่น" },
  feedback: { title: "Feedback & หมายเหตุ", subtitle: "สรุปงานที่มีปัญหา รายละเอียดหมายเหตุ และปัญหาที่พบบ่อย" },
  records: { title: "รายการทั้งหมด", subtitle: "ค้นหา กรอง เรียงลำดับ และตรวจสอบข้อมูลจาก Google Sheets" },
  team: { title: "ทีมช่าง", subtitle: "ตรวจสอบและเปรียบเทียบภาระงานของผู้รับผิดชอบแต่ละคน" },
  source: { title: "แหล่งข้อมูล", subtitle: "สถานะการเชื่อมต่อและความสมบูรณ์ของข้อมูล Google Sheets" },
  alerts: { title: "การแจ้งเตือน", subtitle: "รายการข้อมูลไม่ครบ งานยกเลิก และรายการที่ควรติดตาม" },
  settings: { title: "ตั้งค่า", subtitle: "ตั้งค่าการแสดงผลและตรวจสอบพฤติกรรมของ Dashboard" },
};

function filtersFromParams(params: URLSearchParams): Filters {
  const quality = params.get("quality") || "";
  return {
    search: params.get("search") || "",
    status: params.get("status") || "",
    technician: params.get("technician") || "",
    year: params.get("year") || "",
    from: params.get("from") || "",
    to: params.get("to") || "",
    quality: validQuality.includes(quality as QualityFilter) ? quality as QualityFilter : "",
  };
}

function viewFromParams(params: URLSearchParams): ViewId {
  const view = params.get("view") as ViewId | null;
  return view && validViews.includes(view) ? view : "overview";
}

function paramsFromState(filters: Filters, view: ViewId) {
  const params = new URLSearchParams();
  if (view !== "overview") params.set("view", view);
  filterKeys.forEach((key) => {
    if (filters[key]) params.set(key, filters[key]);
  });
  return params;
}

function parseSavedViews(value: string | null): SavedView[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as SavedView[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item.id && item.name && item.filters && validViews.includes(item.view as ViewId))
      .map((item) => ({ ...item, filters: { ...emptyFilters, ...item.filters } })).slice(0, 12);
  } catch {
    return [];
  }
}

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text;
}

function htmlCell(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[char] || char));
}

function downloadText(filename: string, mimeType: string, text: string) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function monthRange(month: string) {
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  if (!year || !monthNumber) return null;
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return {
    from: `${yearText}-${monthText}-01`,
    to: `${yearText}-${monthText}-${String(lastDay).padStart(2, "0")}`,
  };
}

export function Dashboard() {
  const { data, error, loading, refreshing, refresh } = useDashboardData();
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [activeView, setActiveView] = useState<ViewId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const deferredSearch = useDeferredValue(filters.search.toLowerCase());
  const records = data?.records || emptyRecords;

  useEffect(() => {
    setSidebarCollapsed(window.localStorage.getItem("access-time-sidebar-collapsed") === "true");
    setSavedViews(parseSavedViews(window.localStorage.getItem(savedViewsKey)));

    function applyLocationState() {
      const params = new URLSearchParams(window.location.search);
      setFilters(filtersFromParams(params));
      setActiveView(viewFromParams(params));
    }

    applyLocationState();
    window.addEventListener("popstate", applyLocationState);
    return () => window.removeEventListener("popstate", applyLocationState);
  }, []);

  function replaceUrl(nextFilters: Filters, nextView: ViewId) {
    const params = paramsFromState(nextFilters, nextView);
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }

  function applyDashboardState(nextFilters: Filters, nextView = activeView, scroll = false) {
    // A date range only makes sense within its year, so keep that year in the URL with it.
    const pinned = (nextFilters.from || nextFilters.to) && !nextFilters.year
      ? { ...nextFilters, year: String(selectedYear) }
      : nextFilters;
    setFilters(pinned);
    setActiveView(nextView);
    replaceUrl(pinned, nextView);
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateFilter(key: keyof Filters, value: string) {
    applyDashboardState({ ...filters, [key]: value }, activeView);
  }

  function toggleSidebar() {
    setSidebarCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem("access-time-sidebar-collapsed", String(next));
      return next;
    });
  }

  function selectView(view: ViewId) {
    applyDashboardState(filters, view, true);
  }

  const statuses = useMemo(() => [...new Set(records.map((item) => item.status))].sort(), [records]);
  const technicians = useMemo(() => [...new Set(records.map((item) => item.technician))].sort(), [records]);
  const years = useMemo(() => [...new Set([currentYear, ...availableYears(records)])].sort((a, b) => b - a), [records]);
  const selectedYear = Number(filters.year) || defaultYear(records, currentYear);
  const baseFiltered = useMemo(() => records.filter((record) => {
    const searchable = `${record.customer} ${record.refNo} ${record.status} ${record.product} ${record.area} ${record.province} ${record.region} ${record.technician} ${record.division} ${record.divisionGroup} ${record.solutionType} ${record.note}`.toLowerCase();
    const inYear = !record.date || new Date(record.date).getFullYear() === selectedYear;
    const afterStart = !filters.from || !record.date || record.date.slice(0, 10) >= filters.from;
    const beforeEnd = !filters.to || !record.date || record.date.slice(0, 10) <= filters.to;
    return (!deferredSearch || searchable.includes(deferredSearch)) && (!filters.status || record.status === filters.status) &&
      (!filters.technician || record.technician === filters.technician) && inYear && afterStart && beforeEnd;
  }), [records, deferredSearch, filters.status, filters.technician, selectedYear, filters.from, filters.to]);
  const filtered = useMemo(
    () => baseFiltered.filter((record) => matchesQualityFilter(record, filters.quality)),
    [baseFiltered, filters.quality],
  );

  const tableResetKey = JSON.stringify([filters, selectedYear]);

  function exportCsv() {
    const header = exportColumns.map((column) => csvCell(column.label)).join(",");
    const rows = filtered.map((record) => exportColumns.map((column) => csvCell(record[column.key])).join(","));
    downloadText(`access-time-filtered-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8", `\uFEFF${[header, ...rows].join("\r\n")}`);
  }

  function exportExcel() {
    const header = exportColumns.map((column) => `<th>${htmlCell(column.label)}</th>`).join("");
    const rows = filtered.map((record) => `<tr>${exportColumns.map((column) => `<td>${htmlCell(record[column.key])}</td>`).join("")}</tr>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></body></html>`;
    downloadText(`access-time-filtered-${new Date().toISOString().slice(0, 10)}.xls`, "application/vnd.ms-excel;charset=utf-8", html);
  }

  function printPdf() {
    window.print();
  }

  function saveCurrentView() {
    const name = window.prompt("ตั้งชื่อมุมมองนี้", viewInfo[activeView].title);
    if (!name?.trim()) return;
    const next: SavedView[] = [{ id: crypto.randomUUID(), name: name.trim(), filters, view: activeView }, ...savedViews].slice(0, 12);
    setSavedViews(next);
    window.localStorage.setItem(savedViewsKey, JSON.stringify(next));
  }

  function applySavedView(id: string) {
    const saved = savedViews.find((item) => item.id === id);
    if (!saved) return;
    applyDashboardState(saved.filters, saved.view as ViewId, true);
  }

  function deleteSavedView(id: string) {
    const next = savedViews.filter((item) => item.id !== id);
    setSavedViews(next);
    window.localStorage.setItem(savedViewsKey, JSON.stringify(next));
  }

  function handleSummaryDrilldown(target: SummaryDrilldown) {
    if (target === "install") applyDashboardState({ ...filters, search: "install", status: "", quality: "" }, "records", true);
    else if (target === "onsite") applyDashboardState({ ...filters, search: "onsite", status: "", quality: "" }, "records", true);
    else if (target === "attention") applyDashboardState({ ...filters, quality: "" }, "alerts", true);
    else applyDashboardState(emptyFilters, "records", true);
  }

  function handleMonthDrilldown(month: string) {
    const range = monthRange(month);
    if (range) applyDashboardState({ ...filters, ...range, quality: "" }, "records", true);
  }

  const filterBar = <FilterBar filters={{ ...filters, year: String(selectedYear) }} statuses={statuses} technicians={technicians} years={years}
    savedViews={savedViews} recordCount={filtered.length}
    onChange={updateFilter}
    onClear={() => applyDashboardState(emptyFilters, activeView)}
    onExportCsv={exportCsv}
    onExportExcel={exportExcel}
    onPrint={printPdf}
    onSaveView={saveCurrentView}
    onApplySavedView={applySavedView}
    onDeleteSavedView={deleteSavedView} />;

  function charts() {
    return <Charts records={filtered}
      onStatus={(status) => applyDashboardState({ ...filters, status, search: "", quality: "" }, "records", true)}
      onProduct={(product) => applyDashboardState({ ...filters, search: product, status: "", quality: "" }, "records", true)}
      onMonth={handleMonthDrilldown} />;
  }

  function summaryCards() {
    return <SummaryCards records={filtered} onDrilldown={handleSummaryDrilldown} />;
  }

  function renderView() {
    if (activeView === "overview") return <>{summaryCards()}{filterBar}{charts()}<InstallationAnalytics records={filtered} allRecords={records} year={selectedYear}
      onMonth={handleMonthDrilldown}
      onProvince={(province) => applyDashboardState({ ...filters, search: province, status: "", quality: "" }, "records", true)} /><AlertsAndLatest records={filtered} /></>;
    if (activeView === "analytics") return <>{summaryCards()}{filterBar}<OperationalInsights records={baseFiltered} activeQuality={filters.quality}
      onQuality={(quality) => applyDashboardState({ ...filters, quality })}
      onTechnician={(technician) => applyDashboardState({ ...filters, technician, quality: "" }, "team", true)}
      onSearch={(search) => applyDashboardState({ ...filters, search, quality: "" }, "records", true)} />{charts()}</>;
    if (activeView === "scanner-products") return <>{filterBar}<ProductAnalyticsView records={filtered} year={selectedYear} kind="scanner"
      onMonth={handleMonthDrilldown} onModel={(model) => applyDashboardState({ ...filters, search: model, status: "", quality: "" }, "records", true)} /></>;
    if (activeView === "big-products") return <>{filterBar}<ProductAnalyticsView records={filtered} year={selectedYear} kind="bigProduct"
      onMonth={handleMonthDrilldown} onModel={(model) => applyDashboardState({ ...filters, search: model, status: "", quality: "" }, "records", true)} /></>;
    if (activeView === "feedback") return <>{filterBar}<FeedbackView records={filtered} year={selectedYear}
      onOpenRecord={(record) => applyDashboardState({ ...filters, search: record.refNo !== "-" ? record.refNo : record.customer, quality: "" }, "records", true)} /></>;
    if (activeView === "records") return <>{filterBar}<DataTable records={filtered} resetKey={tableResetKey} /></>;
    if (activeView === "team") return <>{filterBar}<TeamView records={baseFiltered} onTechnician={(technician) => applyDashboardState({ ...filters, technician })} />{filters.technician ? <DataTable records={filtered} resetKey={tableResetKey} /> : null}</>;
    if (activeView === "source") return <SourceView records={records} source={data?.source} fetchedAt={data?.fetchedAt} stale={Boolean(error)} />;
    if (activeView === "alerts") return <AlertsView records={records} />;
    return <SettingsView source={data?.source} collapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} />;
  }

  return (
    <div className={sidebarCollapsed ? "app-shell sidebar-is-collapsed" : "app-shell"}>
      <Sidebar activeView={activeView} collapsed={sidebarCollapsed} onSelect={selectView} onToggle={toggleSidebar} />
      <main className="main-content">
        <Header fetchedAt={data?.fetchedAt} refreshing={refreshing} title={viewInfo[activeView].title} subtitle={viewInfo[activeView].subtitle} onRefresh={refresh} />
        <div className="page-content">
          {loading ? <div className="state-card"><LoaderCircle className="spin" /><h2>กำลังโหลดข้อมูลจาก Google Sheets</h2><p>กำลังเตรียม Dashboard ล่าสุดให้คุณ</p></div> : null}
          {error && !data ? <div className="state-card error"><AlertTriangle /><h2>เชื่อมต่อข้อมูลไม่สำเร็จ</h2><p>{error}</p><button className="primary-button" onClick={refresh} disabled={refreshing}>ลองอีกครั้ง</button></div> : null}
          {error && data ? <div className="stale-banner" role="status"><AlertTriangle size={18} /><span>รีเฟรชข้อมูลไม่สำเร็จ กำลังแสดงข้อมูลชุดล่าสุดที่โหลดได้ ระบบจะลองใหม่อัตโนมัติ</span></div> : null}
          {!loading && data ? <>{renderView()}<footer>Source: Google Sheets Public CSV · Auto refresh ทุก {Number(process.env.NEXT_PUBLIC_REFRESH_INTERVAL || 60000) / 1000} วินาที</footer></> : null}
        </div>
      </main>
    </div>
  );
}
