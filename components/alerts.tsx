import { AlertCircle, ArrowUpRight, Clock3 } from "lucide-react";
import { isAttentionRecord, statusTone } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

export function AlertsAndLatest({ records }: { records: WorkRecord[] }) {
  const alerts = records.filter(isAttentionRecord).slice(0, 5);
  const latest = [...records].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 10);
  return (
    <section className="split-grid">
      <article className="list-card">
        <div className="section-title"><div><h2>รายการที่ควรติดตาม</h2><p>ข้อมูลไม่ครบ มีหมายเหตุ หรือสถานะต้องตรวจสอบ</p></div><AlertCircle size={20} className="risk-text" /></div>
        <div className="record-list">
          {alerts.length ? alerts.map((record) => (
            <div className="compact-row" key={record.id}>
              <span className={`status-dot ${statusTone(record.status)}`} />
              <div><strong>{record.customer}</strong><p>{record.refNo} · {record.note || (record.technician === "ยังไม่ระบุ" ? "ยังไม่ระบุผู้รับผิดชอบ" : record.status)}</p></div>
              <ArrowUpRight size={16} />
            </div>
          )) : <p className="empty-text">ไม่พบรายการที่ต้องติดตาม</p>}
        </div>
      </article>
      <article className="list-card">
        <div className="section-title"><div><h2>รายการล่าสุด 10 รายการ</h2><p>เรียงตามวันที่ใน Google Sheets</p></div><Clock3 size={20} /></div>
        <div className="record-list latest-list">
          {latest.map((record) => (
            <div className="compact-row" key={record.id}>
              <span className={`status-dot ${statusTone(record.status)}`} />
              <div><strong>{record.customer}</strong><p>{record.dateLabel} · {record.technician}</p></div>
              <span className={`status-badge ${statusTone(record.status)}`}>{record.status}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
