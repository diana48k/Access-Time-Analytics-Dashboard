"use client";

import { useMemo, useState } from "react";
import { ExternalLink, MapPin, X } from "lucide-react";
import thailandMap from "@svg-maps/thailand";
import { provinceDistribution, regionDistribution, type ProvinceMetric } from "@/lib/analytics";
import { PROVINCE_BY_ENGLISH_NAME } from "@/lib/thailand";
import type { WorkRecord } from "@/lib/types";

function mapFill(customers: number, maxCustomers: number) {
  if (!customers) return "#F1F5F9";
  const ratio = customers / Math.max(1, maxCustomers);
  if (ratio > 0.75) return "#1D4ED8";
  if (ratio > 0.5) return "#3B82F6";
  if (ratio > 0.25) return "#93C5FD";
  return "#DBEAFE";
}

export function ThailandInstallationMap({ records, year, onOpenRecords }: {
  records: WorkRecord[];
  year: number;
  onOpenRecords?: (province: string) => void;
}) {
  const [hovered, setHovered] = useState<ProvinceMetric | null>(null);
  const [selected, setSelected] = useState<ProvinceMetric | null>(null);
  const provinces = useMemo(() => provinceDistribution(records, year), [records, year]);
  const regions = useMemo(() => regionDistribution(records, year), [records, year]);
  const provinceMap = useMemo(() => new Map(provinces.map((item) => [item.province, item])), [provinces]);
  const maxCustomers = Math.max(0, ...provinces.filter((item) => item.province !== "ไม่ระบุ").map((item) => item.customers));
  const ranked = provinces.filter((item) => item.province !== "ไม่ระบุ").slice(0, 5);
  const unknown = provinceMap.get("ไม่ระบุ");

  function openProvince(metric?: ProvinceMetric) {
    if (metric?.jobs) setSelected(metric);
  }

  return (
    <article className="chart-card map-card">
      <div className="section-title">
        <div><h2>พื้นที่งานติดตั้ง</h2><p>จำนวนลูกค้าไม่ซ้ำรายจังหวัด · คลิกจังหวัดเพื่อดูรายละเอียด</p></div>
        <div className="map-legend" aria-label="ระดับจำนวนลูกค้า"><span>น้อย</span><i /><i /><i /><i /><span>มาก</span></div>
      </div>
      <div className="map-layout">
        <div className="map-canvas">
          <svg viewBox={thailandMap.viewBox} role="img" aria-label={`แผนที่งานติดตั้งประเทศไทย ปี ${year}`}>
            {thailandMap.locations.map((location: { id: string; name: string; path: string }) => {
              const province = PROVINCE_BY_ENGLISH_NAME.get(location.name);
              if (!province) return <path key={location.id} d={location.path} className="map-water" />;
              const metric = provinceMap.get(province.name);
              const label = `${province.name} ${metric?.customers || 0} ลูกค้า ${metric?.jobs || 0} งาน`;
              return <path key={location.id} d={location.path} fill={mapFill(metric?.customers || 0, maxCustomers)}
                className={metric?.jobs ? "province-shape has-data" : "province-shape"}
                tabIndex={metric?.jobs ? 0 : -1} role={metric?.jobs ? "button" : undefined} aria-label={label}
                onMouseEnter={() => setHovered(metric || null)} onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(metric || null)} onBlur={() => setHovered(null)}
                onClick={() => openProvince(metric)}
                onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && metric?.jobs) openProvince(metric); }} />;
            })}
          </svg>
          <div className={hovered ? "map-tooltip visible" : "map-tooltip"} aria-live="polite">
            {hovered ? <><strong>{hovered.province}</strong><span>{hovered.region}</span><b>{hovered.customers.toLocaleString()} ลูกค้า · {hovered.jobs.toLocaleString()} งาน</b></> : <span>วางเมาส์เหนือจังหวัดเพื่อดูข้อมูล</span>}
          </div>
        </div>
        <div className="map-summary">
          <div><h3>จังหวัดที่ลูกค้ากระจุกตัว</h3>{ranked.length ? <ol>{ranked.map((item) => <li key={item.province}><button onClick={() => setSelected(item)}><b>{item.province}</b><span>{item.customers} ลูกค้า</span><small>{item.jobs} งาน</small></button></li>)}</ol> : <p className="empty-copy">ไม่พบงานติดตั้งในปีที่เลือก</p>}</div>
          <div><h3>สรุปตามภูมิภาค</h3><ul>{regions.map((item) => <li key={item.region}><span>{item.region}</span><b>{item.customers} ลูกค้า</b><small>{item.jobs} งาน</small></li>)}</ul></div>
          {unknown ? <p className="data-caveat"><MapPin size={14} />ไม่ระบุจังหวัด {unknown.jobs} งาน ({unknown.customers} ลูกค้า)</p> : null}
          <a className="map-credit" href="https://github.com/VictorCazanave/svg-maps/tree/master/packages/thailand" target="_blank" rel="noreferrer">แผนที่ © SVG Maps · CC BY 4.0 <ExternalLink size={11} /></a>
        </div>
      </div>

      {selected ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section className="province-modal" role="dialog" aria-modal="true" aria-labelledby="province-title">
          <button className="modal-close" onClick={() => setSelected(null)} aria-label="ปิด"><X size={19} /></button>
          <div className="province-modal-heading"><MapPin /><div><h2 id="province-title">{selected.province}</h2><p>{selected.region} · {selected.customers} ลูกค้า · {selected.jobs} งานติดตั้ง</p></div></div>
          <div className="province-customer-list">
            {[...new Map(selected.records.map((record) => [record.customerId, record])).values()].slice(0, 12).map((record) => (
              <div key={record.customerId}><strong>{record.customer}</strong><span>{record.refNo}</span><small>{record.dateLabel} · {record.divisionGroup} · {record.solutionType}</small></div>
            ))}
          </div>
          {selected.customers > 12 ? <p className="modal-more">และอีก {(selected.customers - 12).toLocaleString()} ลูกค้า</p> : null}
          <button className="primary-button" onClick={() => { setSelected(null); onOpenRecords?.(selected.province); }}>เปิดรายการทั้งหมด</button>
        </section>
      </div> : null}
    </article>
  );
}
