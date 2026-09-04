import { Download, FileSpreadsheet, Printer, Save, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import type { QualityFilter } from "@/lib/analytics";

export type Filters = { search: string; status: string; technician: string; year: string; from: string; to: string; quality: QualityFilter };
export type SavedView = { id: string; name: string; filters: Filters; view: string };

export function FilterBar({
  filters,
  statuses,
  technicians,
  years,
  savedViews,
  recordCount,
  onChange,
  onClear,
  onExportCsv,
  onExportExcel,
  onPrint,
  onSaveView,
  onApplySavedView,
  onDeleteSavedView,
}: {
  filters: Filters;
  statuses: string[];
  technicians: string[];
  years: number[];
  savedViews: SavedView[];
  recordCount: number;
  onChange: (key: keyof Filters, value: string) => void;
  onClear: () => void;
  onExportCsv: () => void;
  onExportExcel: () => void;
  onPrint: () => void;
  onSaveView: () => void;
  onApplySavedView: (id: string) => void;
  onDeleteSavedView: (id: string) => void;
}) {
  const active = Object.entries(filters).some(([key, value]) => key !== "year" && Boolean(value));
  return (
    <section className="filter-bar">
      <div className="filter-heading"><SlidersHorizontal size={18} /><strong>ค้นหาและกรองข้อมูล</strong></div>
      <label className="search-field">
        <Search size={17} />
        <input value={filters.search} onChange={(e) => onChange("search", e.target.value)} placeholder="ค้นหาลูกค้า, RefNo, สถานะ, สินค้า, พื้นที่..." />
      </label>
      <select value={filters.status} onChange={(e) => onChange("status", e.target.value)}>
        <option value="">ทุกสถานะ</option>
        {statuses.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select value={filters.technician} onChange={(e) => onChange("technician", e.target.value)}>
        <option value="">ช่างทุกคน</option>
        {technicians.map((item) => <option key={item}>{item}</option>)}
      </select>
      <select aria-label="ปีที่แสดง" value={filters.year} onChange={(e) => onChange("year", e.target.value)}>
        {years.map((year) => <option value={year} key={year}>ปี {year}</option>)}
      </select>
      <input aria-label="วันที่เริ่มต้น" type="date" value={filters.from} onChange={(e) => onChange("from", e.target.value)} />
      <input aria-label="วันที่สิ้นสุด" type="date" value={filters.to} onChange={(e) => onChange("to", e.target.value)} />
      {filters.quality ? <span className="active-filter">กรองข้อมูลที่ต้องแก้ไข</span> : null}
      {active ? <button className="clear-button" onClick={onClear}><X size={16} />ล้างตัวกรอง</button> : null}

      <div className="filter-actions" aria-label="Dashboard actions">
        <button type="button" title="Export CSV" onClick={onExportCsv} disabled={!recordCount}><Download size={15} /><span>CSV</span></button>
        <button type="button" title="Export Excel" onClick={onExportExcel} disabled={!recordCount}><FileSpreadsheet size={15} /><span>Excel</span></button>
        <button type="button" title="Print or save PDF" onClick={onPrint} disabled={!recordCount}><Printer size={15} /><span>PDF</span></button>
        <button type="button" title="Save current view" onClick={onSaveView}><Save size={15} /><span>Save</span></button>
        {savedViews.length ? (
          <select className="saved-view-select" defaultValue="" onChange={(event) => {
            if (event.target.value) onApplySavedView(event.target.value);
            event.currentTarget.value = "";
          }}>
            <option value="">Saved views</option>
            {savedViews.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
        ) : null}
        {savedViews.length ? (
          <button type="button" title="Delete latest saved view" onClick={() => onDeleteSavedView(savedViews[0].id)}>
            <Trash2 size={15} /><span>Delete</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
