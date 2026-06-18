import { Search, SlidersHorizontal, X } from "lucide-react";
import type { QualityFilter } from "@/lib/analytics";

export type Filters = { search: string; status: string; technician: string; from: string; to: string; quality: QualityFilter };

export function FilterBar({ filters, statuses, technicians, onChange, onClear }: {
  filters: Filters; statuses: string[]; technicians: string[];
  onChange: (key: keyof Filters, value: string) => void; onClear: () => void;
}) {
  const active = Object.values(filters).some(Boolean);
  return (
    <section className="filter-bar">
      <div className="filter-heading"><SlidersHorizontal size={18} /><strong>ค้นหาและกรองข้อมูล</strong></div>
      <label className="search-field"><Search size={17} /><input value={filters.search} onChange={(e) => onChange("search", e.target.value)} placeholder="ค้นหาลูกค้า, RefNo, สินค้า, พื้นที่..." /></label>
      <select value={filters.status} onChange={(e) => onChange("status", e.target.value)}><option value="">ทุกสถานะ</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
      <select value={filters.technician} onChange={(e) => onChange("technician", e.target.value)}><option value="">ช่างทุกคน</option>{technicians.map((item) => <option key={item}>{item}</option>)}</select>
      <input aria-label="วันที่เริ่มต้น" type="date" value={filters.from} onChange={(e) => onChange("from", e.target.value)} />
      <input aria-label="วันที่สิ้นสุด" type="date" value={filters.to} onChange={(e) => onChange("to", e.target.value)} />
      {filters.quality ? <span className="active-filter">กรองข้อมูลที่ต้องแก้ไข</span> : null}
      {active ? <button className="clear-button" onClick={onClear}><X size={16} />ล้างตัวกรอง</button> : null}
    </section>
  );
}
