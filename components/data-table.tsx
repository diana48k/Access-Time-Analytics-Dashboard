"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, ChevronLeft, ChevronRight } from "lucide-react";
import { statusTone } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const PAGE_SIZE = 20;
type SortKey = "date" | "customer" | "status" | "machines" | "doors" | "technician";

// resetKey changes when the filters do. Auto refresh replaces `records` but must keep the page.
export function DataTable({ records, resetKey = "" }: { records: WorkRecord[]; resetKey?: string }) {
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [ascending, setAscending] = useState(false);
  const [page, setPage] = useState(1);
  const sorted = useMemo(() => [...records].sort((a, b) => {
    const result = String(a[sortKey]).localeCompare(String(b[sortKey]), "th", { numeric: true });
    return ascending ? result : -result;
  }), [records, sortKey, ascending]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const visible = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  function sort(key: SortKey) {
    if (key === sortKey) setAscending((value) => !value);
    else { setSortKey(key); setAscending(true); }
  }
  const headers: { label: string; key?: SortKey }[] = [
    { label: "วันที่", key: "date" }, { label: "ลูกค้า", key: "customer" }, { label: "สถานะ", key: "status" },
    { label: "RefNo" }, { label: "เครื่อง", key: "machines" }, { label: "ประตู", key: "doors" },
    { label: "สินค้า" }, { label: "Division" }, { label: "ช่างหลัก", key: "technician" }, { label: "พื้นที่" },
  ];
  return (
    <section className="table-card">
      <div className="section-title table-heading"><div><h2>รายการงานทั้งหมด</h2><p>แสดง {records.length.toLocaleString()} รายการตามตัวกรองปัจจุบัน</p></div><span>คลิกหัวตารางเพื่อเรียงลำดับ</span></div>
      <div className="table-scroll"><table><thead><tr>{headers.map((header) => <th key={header.label} onClick={() => header.key && sort(header.key)} className={header.key ? "sortable" : ""}>{header.label}{header.key ? <ArrowDownUp size={12} /> : null}</th>)}</tr></thead>
        <tbody>{visible.map((record) => <tr key={record.id}>
          <td>{record.dateLabel}</td><td><strong>{record.customer}</strong><small>{record.customerType}</small></td>
          <td><span className={`status-badge ${statusTone(record.status)}`}>{record.status}</span></td><td>{record.refNo}</td>
          <td>{record.machines}</td><td>{record.doors}</td><td>{record.product}</td><td>{record.division}</td><td>{record.technician}</td><td>{record.area}</td>
        </tr>)}</tbody></table></div>
      <div className="mobile-record-list">
        {visible.map((record) => (
          <article className="mobile-record-card" key={record.id}>
            <div className="mobile-record-head">
              <div><strong>{record.customer}</strong><span>{record.dateLabel} · {record.refNo}</span></div>
              <span className={`status-badge ${statusTone(record.status)}`}>{record.status}</span>
            </div>
            <dl>
              <div><dt>ช่าง</dt><dd>{record.technician}</dd></div>
              <div><dt>พื้นที่</dt><dd>{record.area}</dd></div>
              <div><dt>สินค้า</dt><dd>{record.product}</dd></div>
              <div><dt>อุปกรณ์</dt><dd>{record.machines} เครื่อง / {record.doors} ประตู</dd></div>
            </dl>
          </article>
        ))}
      </div>
      <div className="pagination"><span>หน้า {currentPage} จาก {pages}</span><button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} /></button><button disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={16} /></button></div>
    </section>
  );
}
