"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";
import { AlertsAndLatest } from "@/components/alerts";
import { Charts } from "@/components/charts";
import { DataTable } from "@/components/data-table";
import { FilterBar, type Filters } from "@/components/filter-bar";
import { Header } from "@/components/header";
import { AlertsView, SettingsView, SourceView, TeamView } from "@/components/menu-views";
import { OperationalInsights } from "@/components/operational-insights";
import { Sidebar, type ViewId } from "@/components/sidebar";
import { SummaryCards } from "@/components/summary-cards";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { matchesQualityFilter } from "@/lib/analytics";

const emptyFilters: Filters = { search: "", status: "", technician: "", from: "", to: "", quality: "" };
const emptyRecords: never[] = [];
const viewInfo: Record<ViewId, { title: string; subtitle: string }> = {
  overview: { title: "ภาพรวม", subtitle: "สรุปสถานการณ์งานติดตั้ง บริการ และรายการล่าสุด" },
  analytics: { title: "วิเคราะห์งาน", subtitle: "วิเคราะห์คุณภาพข้อมูล ภาระงาน ทีม ลูกค้า พื้นที่ และแนวโน้ม" },
  records: { title: "รายการทั้งหมด", subtitle: "ค้นหา กรอง เรียงลำดับ และตรวจสอบข้อมูลจาก Google Sheets" },
  team: { title: "ทีมช่าง", subtitle: "ตรวจสอบและเปรียบเทียบภาระงานของผู้รับผิดชอบแต่ละคน" },
  source: { title: "แหล่งข้อมูล", subtitle: "สถานะการเชื่อมต่อและความสมบูรณ์ของข้อมูล Google Sheets" },
  alerts: { title: "การแจ้งเตือน", subtitle: "รายการข้อมูลไม่ครบ งานยกเลิก และรายการที่ควรติดตาม" },
  settings: { title: "ตั้งค่า", subtitle: "ตั้งค่าการแสดงผลและตรวจสอบพฤติกรรมของ Dashboard" },
};

export function Dashboard() {
  const { data, error, loading, refreshing, refresh } = useDashboardData();
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [activeView, setActiveView] = useState<ViewId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const deferredSearch = useDeferredValue(filters.search.toLowerCase());
  const records = data?.records || emptyRecords;

  useEffect(() => {
    setSidebarCollapsed(window.localStorage.getItem("access-time-sidebar-collapsed") === "true");
  }, []);

  function toggleSidebar() {
    setSidebarCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem("access-time-sidebar-collapsed", String(next));
      return next;
    });
  }

  function selectView(view: ViewId) {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const statuses = useMemo(() => [...new Set(records.map((item) => item.status))].sort(), [records]);
  const technicians = useMemo(() => [...new Set(records.map((item) => item.technician))].sort(), [records]);
  const baseFiltered = useMemo(() => records.filter((record) => {
    const searchable = `${record.customer} ${record.refNo} ${record.product} ${record.area} ${record.technician}`.toLowerCase();
    const afterStart = !filters.from || !record.date || record.date.slice(0, 10) >= filters.from;
    const beforeEnd = !filters.to || !record.date || record.date.slice(0, 10) <= filters.to;
    return (!deferredSearch || searchable.includes(deferredSearch)) && (!filters.status || record.status === filters.status) &&
      (!filters.technician || record.technician === filters.technician) && afterStart && beforeEnd;
  }), [records, deferredSearch, filters.status, filters.technician, filters.from, filters.to]);
  const filtered = useMemo(
    () => baseFiltered.filter((record) => matchesQualityFilter(record, filters.quality)),
    [baseFiltered, filters.quality],
  );

  const filterBar = <FilterBar filters={filters} statuses={statuses} technicians={technicians}
    onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
    onClear={() => setFilters(emptyFilters)} />;

  function renderView() {
    if (activeView === "overview") return <><SummaryCards records={filtered} />{filterBar}<Charts records={filtered} /><AlertsAndLatest records={filtered} /></>;
    if (activeView === "analytics") return <><SummaryCards records={filtered} />{filterBar}<OperationalInsights records={baseFiltered} activeQuality={filters.quality}
      onQuality={(quality) => setFilters((current) => ({ ...current, quality }))}
      onTechnician={(technician) => setFilters((current) => ({ ...current, technician, quality: "" }))}
      onSearch={(search) => setFilters((current) => ({ ...current, search, quality: "" }))} /><Charts records={filtered} /></>;
    if (activeView === "records") return <>{filterBar}<DataTable records={filtered} /></>;
    if (activeView === "team") return <>{filterBar}<TeamView records={baseFiltered} onTechnician={(technician) => setFilters((current) => ({ ...current, technician }))} />{filters.technician ? <DataTable records={filtered} /> : null}</>;
    if (activeView === "source") return <SourceView records={records} source={data?.source} fetchedAt={data?.fetchedAt} />;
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
          {error ? <div className="state-card error"><AlertTriangle /><h2>เชื่อมต่อข้อมูลไม่สำเร็จ</h2><p>{error}</p><button className="primary-button" onClick={refresh}>ลองอีกครั้ง</button></div> : null}
          {!loading && !error ? <>{renderView()}<footer>Source: Google Sheets Public CSV · Auto refresh ทุก {Number(process.env.NEXT_PUBLIC_REFRESH_INTERVAL || 60000) / 1000} วินาที</footer></> : null}
        </div>
      </main>
    </div>
  );
}
