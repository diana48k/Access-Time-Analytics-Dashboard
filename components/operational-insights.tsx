"use client";

import { AlertCircle, Boxes, FileQuestion, MapPinOff, MessageSquareWarning, UserRoundX } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  countBy, divisionComparison, repeatedRefNos, technicianWorkload, type QualityFilter,
} from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const qualityItems: { key: QualityFilter; label: string; icon: typeof AlertCircle; test: (record: WorkRecord) => boolean }[] = [
  { key: "missingRef", label: "ไม่มี RefNo", icon: FileQuestion, test: (record) => record.refNo === "-" },
  { key: "unassigned", label: "ยังไม่ระบุช่าง", icon: UserRoundX, test: (record) => record.technician === "ยังไม่ระบุ" },
  { key: "missingArea", label: "ไม่มีพื้นที่", icon: MapPinOff, test: (record) => record.area === "-" },
  { key: "missingProduct", label: "ไม่มีสินค้า", icon: Boxes, test: (record) => record.product === "-" },
  { key: "zeroAssets", label: "เครื่องและประตูเป็น 0", icon: AlertCircle, test: (record) => record.machines === 0 && record.doors === 0 },
  { key: "hasNote", label: "มีหมายเหตุ", icon: MessageSquareWarning, test: (record) => Boolean(record.note) },
];

function Panel({ title, description, children, className = "" }: {
  title: string; description: string; children: React.ReactNode; className?: string;
}) {
  return <article className={`insight-panel ${className}`}><div className="section-title"><div><h2>{title}</h2><p>{description}</p></div></div>{children}</article>;
}

export function OperationalInsights({ records, activeQuality, onQuality, onTechnician, onSearch }: {
  records: WorkRecord[]; activeQuality: QualityFilter;
  onQuality: (quality: QualityFilter) => void; onTechnician: (technician: string) => void; onSearch: (search: string) => void;
}) {
  const workload = technicianWorkload(records);
  const divisions = divisionComparison(records);
  const customers = countBy(records, "customer", 8);
  const customerTypes = countBy(records, "customerType", 4);
  const areas = countBy(records.filter((record) => record.area !== "-"), "area", 8);
  const repeats = repeatedRefNos(records);

  return <>
    <section className="quality-section">
      <div className="section-heading"><div><h2>คุณภาพข้อมูล</h2><p>กด Card เพื่อกรองรายการที่ต้องตรวจสอบในตาราง</p></div></div>
      <div className="quality-grid">{qualityItems.map(({ key, label, icon: Icon, test }) => {
        const value = records.filter(test).length;
        const percent = records.length ? Math.round(value * 100 / records.length) : 0;
        return <button key={key} className={activeQuality === key ? "quality-card active" : "quality-card"} onClick={() => onQuality(activeQuality === key ? "" : key)}>
          <Icon size={18} /><span>{label}</span><strong>{value.toLocaleString()}</strong><small>{percent}% ของรายการ</small>
        </button>;
      })}</div>
    </section>

    <section className="insight-grid">
      <Panel title="ภาระงานรายช่าง" description="กดแท่งกราฟเพื่อดูรายการของช่าง" className="wide-panel">
        <div className="insight-chart"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={workload} layout="vertical" margin={{ left: 10, right: 15 }} onClick={(event) => event?.activeLabel && onTechnician(String(event.activeLabel))}>
            <CartesianGrid stroke="#E8E8E8" horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#9C9C9C" }} />
            <YAxis dataKey="name" type="category" width={72} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#666" }} />
            <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
            <Bar dataKey="jobs" name="จำนวนงาน" fill="#2563EB" radius={[0, 5, 5, 0]} barSize={13} />
          </BarChart>
        </ResponsiveContainer></div>
      </Panel>
      <Panel title="เปรียบเทียบ Division" description="ภาพรวมงานและจุดที่ต้องติดตาม">
        <div className="division-list">{divisions.map((item) => <div className="division-card" key={item.name}>
          <div><strong>{item.name}</strong><span>{item.jobs} งาน</span></div>
          <dl><div><dt>ติดตั้ง</dt><dd>{item.install}</dd></div><div><dt>Onsite</dt><dd>{item.onsite}</dd></div><div><dt>ยกเลิก</dt><dd className="risk-text">{item.canceled}</dd></div><div><dt>ไม่ระบุช่าง</dt><dd className="attention-text">{item.unassigned}</dd></div></dl>
        </div>)}</div>
      </Panel>
      <Panel title="พื้นที่ที่มีงานมาก" description="ใช้วางแผนเส้นทางและกำลังทีม">
        <div className="insight-chart small-chart"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={areas} layout="vertical" margin={{ left: 12, right: 10 }}>
            <XAxis type="number" hide /><YAxis dataKey="name" type="category" width={106} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#666" }} />
            <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
            <Bar dataKey="value" fill="#16A34A" radius={[0, 5, 5, 0]} barSize={11} />
          </BarChart>
        </ResponsiveContainer></div>
      </Panel>
      <Panel title="ลูกค้าที่มีงานสูงสุด" description="กดรายการเพื่อค้นหาใน Dashboard">
        <div className="customer-mix">{customerTypes.map((item) => <div key={item.name}><span>{item.name}</span><strong>{item.value}</strong><small>{records.length ? Math.round(item.value * 100 / records.length) : 0}%</small></div>)}</div>
        <div className="rank-list">{customers.map((item, index) => <button key={item.name} onClick={() => onSearch(item.name)}><b>{index + 1}</b><span>{item.name}</span><strong>{item.value}</strong></button>)}</div>
      </Panel>
      <Panel title="RefNo ที่พบซ้ำ" description="ติดตามงานต่อเนื่องหรืองานที่เข้าซ้ำ">
        <div className="rank-list">{repeats.map((item, index) => <button key={item.name} onClick={() => onSearch(item.name)}><b>{index + 1}</b><span>{item.name}</span><strong>{item.value} ครั้ง</strong></button>)}</div>
      </Panel>
    </section>
  </>;
}
