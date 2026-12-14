"use client";

import { AlertCircle, CheckCircle2, Clock3, Database, ExternalLink, RefreshCw, Settings2, UserRound } from "lucide-react";
import { AlertsAndLatest } from "@/components/alerts";
import { DataTable } from "@/components/data-table";
import { divisionComparison, isAttentionRecord, technicianWorkload } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

function PageIntro({ title, description }: { title: string; description: string }) {
  return <section className="page-intro"><h2>{title}</h2><p>{description}</p></section>;
}

export function TeamView({ records, onTechnician }: { records: WorkRecord[]; onTechnician: (name: string) => void }) {
  const technicians = technicianWorkload(records, 30);
  return <>
    <PageIntro title="ทีมช่างและภาระงาน" description="เปรียบเทียบจำนวนงาน งานติดตั้ง งาน Onsite และอุปกรณ์ที่รับผิดชอบ" />
    <section className="team-grid">{technicians.map((item) => (
      <button className="team-card" key={item.name} onClick={() => onTechnician(item.name)}>
        <div className="team-avatar"><UserRound size={18} /></div>
        <div className="team-name"><strong>{item.name}</strong><span>{item.jobs} งาน</span></div>
        <dl><div><dt>ติดตั้ง</dt><dd>{item.install}</dd></div><div><dt>Onsite</dt><dd>{item.onsite}</dd></div><div><dt>เครื่อง</dt><dd>{item.machines}</dd></div><div><dt>ประตู</dt><dd>{item.doors}</dd></div></dl>
      </button>
    ))}</section>
  </>;
}

export function SourceView({ records, source, fetchedAt, stale }: { records: WorkRecord[]; source?: string; fetchedAt?: string; stale?: boolean }) {
  const quality = [
    ["ข้อมูลทั้งหมด", records.length],
    ["มี RefNo", records.filter((record) => record.refNo !== "-").length],
    ["ระบุช่างแล้ว", records.filter((record) => record.technician !== "ยังไม่ระบุ").length],
    ["ระบุพื้นที่แล้ว", records.filter((record) => record.area !== "-").length],
    ["ระบุสินค้าแล้ว", records.filter((record) => record.product !== "-").length],
  ];
  return <>
    <PageIntro title="แหล่งข้อมูล Google Sheets" description="สถานะการเชื่อมต่อและความสมบูรณ์ของข้อมูลที่ Dashboard ใช้งาน" />
    <section className="source-grid">
      <article className={stale ? "source-card" : "source-card connected"}><Database size={24} /><div><span>สถานะการเชื่อมต่อ</span><strong>{stale ? "รีเฟรชล่าสุดไม่สำเร็จ" : "เชื่อมต่อสำเร็จ"}</strong><small>Public CSV · ไม่ใช้ API Key</small></div>{stale ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}</article>
      <article className="source-card"><RefreshCw size={24} /><div><span>อัปเดตข้อมูลล่าสุด</span><strong>{fetchedAt ? new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(fetchedAt)) : "-"}</strong><small>Auto refresh ทุก 60 วินาที</small></div></article>
      <article className="source-card source-link"><ExternalLink size={24} /><div><span>แหล่งข้อมูล</span><strong>Google Sheets Public CSV</strong><small>{source || "ใช้ URL จาก Environment Variable"}</small></div></article>
    </section>
    <section className="quality-progress"><div className="section-title"><div><h2>ความสมบูรณ์ของข้อมูล</h2><p>คำนวณจากข้อมูลทั้งหมดที่โหลดล่าสุด</p></div></div>
      {quality.map(([label, rawValue]) => { const value = Number(rawValue); const percent = records.length ? Math.round(value * 100 / records.length) : 0; return <div className="progress-row" key={String(label)}><div><span>{label}</span><strong>{value.toLocaleString()} / {records.length.toLocaleString()}</strong></div><div className="progress-track"><i style={{ width: `${percent}%` }} /></div><small>{percent}%</small></div>; })}
    </section>
  </>;
}

export function AlertsView({ records }: { records: WorkRecord[] }) {
  const alerts = records.filter(isAttentionRecord);
  const divisions = divisionComparison(alerts);
  return <>
    <PageIntro title="ศูนย์แจ้งเตือน" description="รวมรายการที่ควรตรวจสอบจากข้อมูลไม่ครบ หมายเหตุ และงานยกเลิกหรือเลื่อน" />
    <section className="alert-summary">
      <article><AlertCircle /><span>รายการที่ควรติดตาม</span><strong>{alerts.length}</strong></article>
      <article><UserRound /><span>ยังไม่ระบุช่าง</span><strong>{records.filter((record) => record.technician === "ยังไม่ระบุ").length}</strong></article>
      <article><Clock3 /><span>ยกเลิก / เลื่อน</span><strong>{records.filter((record) => record.status.includes("CANCEL")).length}</strong></article>
      {divisions.map((item) => <article key={item.name}><Settings2 /><span>{item.name} ต้องติดตาม</span><strong>{item.jobs}</strong></article>)}
    </section>
    <AlertsAndLatest records={records} />
    <DataTable records={alerts} />
  </>;
}

export function SettingsView({ source, collapsed, onToggleSidebar }: { source?: string; collapsed: boolean; onToggleSidebar: () => void }) {
  return <>
    <PageIntro title="ตั้งค่า Dashboard" description="ตรวจสอบค่าการแสดงผลและพฤติกรรมของระบบเวอร์ชันปัจจุบัน" />
    <section className="settings-grid">
      <article className="setting-card"><div><strong>เมนูด้านซ้าย</strong><span>สถานะปัจจุบัน: {collapsed ? "ซ่อนอยู่" : "แสดงอยู่"}</span></div><button onClick={onToggleSidebar}>{collapsed ? "แสดงเมนู" : "ซ่อนเมนู"}</button></article>
      <article className="setting-card"><div><strong>Auto Refresh</strong><span>ดึงข้อมูลล่าสุดอัตโนมัติทุก 60 วินาที</span></div><span className="setting-value">เปิดใช้งาน</span></article>
      <article className="setting-card"><div><strong>แหล่งข้อมูล</strong><span>{source || "กำหนดผ่าน GOOGLE_SHEET_CSV_URL"}</span></div><span className="setting-value">Public CSV</span></article>
      <article className="setting-card"><div><strong>การยืนยันตัวตน</strong><span>เตรียมโครงสร้างสำหรับเพิ่ม Google Login ภายหลัง</span></div><span className="setting-value muted">ยังไม่เปิด</span></article>
    </section>
  </>;
}
