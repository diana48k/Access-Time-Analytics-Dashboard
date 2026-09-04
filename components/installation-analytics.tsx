"use client";

import { BarChart3, BriefcaseBusiness, Building2, UsersRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { isInstalled, monthlyCustomerCohorts, monthlyDivisionComparison } from "@/lib/analytics";
import { ThailandInstallationMap } from "@/components/thailand-map";
import type { WorkRecord } from "@/lib/types";

const chartMargin = { top: 8, right: 8, left: -22, bottom: 0 };
const axisTick = { fontSize: 10, fill: "#8C8C8C" };

function EmptyChart({ show }: { show: boolean }) {
  return show ? <div className="chart-empty">ไม่พบงานติดตั้งในปีและตัวกรองที่เลือก</div> : null;
}

function ComparisonChart({ data, title, onMonth }: {
  data: ReturnType<typeof monthlyDivisionComparison>;
  title: string;
  onMonth?: (month: string) => void;
}) {
  const empty = data.every((month) => month.TA + month.TS + month["ไม่ระบุ"] === 0);
  return <div className="comparison-panel"><h3>{title}</h3><div className="compact-chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={chartMargin} onClick={(event) => event?.activePayload?.[0]?.payload?.monthKey && onMonth?.(String(event.activePayload[0].payload.monthKey))}>
        <defs><pattern id={`hatch-${title.replace(/\s/g, "")}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#64748B" /><line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="2" /></pattern></defs>
        <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
        <Legend iconType="square" wrapperStyle={{ fontSize: 10 }} />
        <Bar dataKey="TA" name="TA" fill="#2563EB" radius={[3, 3, 0, 0]} />
        <Bar dataKey="TS" name="TS" fill={`url(#hatch-${title.replace(/\s/g, "")})`} radius={[3, 3, 0, 0]} />
        <Bar dataKey="ไม่ระบุ" name="ไม่ระบุ" fill="#D4D4D4" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer><EmptyChart show={empty} /></div></div>;
}

export function InstallationAnalytics({ records, allRecords, year, onMonth, onProvince }: {
  records: WorkRecord[];
  allRecords: WorkRecord[];
  year: number;
  onMonth?: (month: string) => void;
  onProvince?: (province: string) => void;
}) {
  const overall = monthlyDivisionComparison(records, year);
  const customers = monthlyCustomerCohorts(records, allRecords, year);
  const access = monthlyDivisionComparison(records, year, "Access");
  const timeAttendance = monthlyDivisionComparison(records, year, "Time Attendance");
  const installed = records.filter((record) => isInstalled(record) && record.date && new Date(record.date).getFullYear() === year);
  const ta = installed.filter((record) => record.divisionGroup === "TA").length;
  const ts = installed.filter((record) => record.divisionGroup === "TS").length;
  const uniqueCustomers = new Set(installed.map((record) => record.customerId)).size;
  const overallEmpty = installed.length === 0;

  return <section className="installation-analytics" aria-label="วิเคราะห์งานติดตั้ง">
    <div className="analytics-heading"><div><span>INSTALLATION ANALYTICS</span><h2>งานติดตั้ง ลูกค้า และพื้นที่</h2><p>ข้อมูลเฉพาะสถานะ INSTALL ปี {year} ภายใต้ตัวกรองปัจจุบัน</p></div>
      <div className="mini-kpis">
        <div><BriefcaseBusiness /><span>งานติดตั้ง</span><strong>{installed.length.toLocaleString()}</strong></div>
        <div><BarChart3 /><span>TA / TS</span><strong>{ta.toLocaleString()} / {ts.toLocaleString()}</strong></div>
        <div><UsersRound /><span>ลูกค้าไม่ซ้ำ</span><strong>{uniqueCustomers.toLocaleString()}</strong></div>
        <div><Building2 /><span>จังหวัด</span><strong>{new Set(installed.filter((record) => record.province !== "ไม่ระบุ").map((record) => record.province)).size}</strong></div>
      </div>
    </div>

    <div className="analytics-chart-grid">
      <article className="chart-card analytics-chart-card"><div className="section-title"><div><h2>เปรียบเทียบงาน TA / TS</h2><p>จำนวนใบงานติดตั้งรายเดือน</p></div></div><div className="analytics-chart-body">
        <ResponsiveContainer width="100%" height="100%"><BarChart data={overall} margin={chartMargin} onClick={(event) => event?.activePayload?.[0]?.payload?.monthKey && onMonth?.(String(event.activePayload[0].payload.monthKey))}>
          <defs><pattern id="overall-ts-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#64748B" /><line x1="0" y1="0" x2="0" y2="6" stroke="#FFFFFF" strokeWidth="2" /></pattern></defs>
          <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} /><Legend iconType="square" wrapperStyle={{ fontSize: 10 }} />
          <Bar dataKey="TA" fill="#2563EB" radius={[4, 4, 0, 0]} /><Bar dataKey="TS" fill="url(#overall-ts-hatch)" radius={[4, 4, 0, 0]} /><Bar dataKey="ไม่ระบุ" fill="#D4D4D4" radius={[4, 4, 0, 0]} />
        </BarChart></ResponsiveContainer><EmptyChart show={overallEmpty} />
      </div></article>

      <article className="chart-card analytics-chart-card"><div className="section-title"><div><h2>ลูกค้าใหม่ / ลูกค้าเก่า</h2><p>นับลูกค้าไม่ซ้ำในแต่ละเดือนจากประวัติงานติดตั้ง</p></div></div><div className="analytics-chart-body">
        <ResponsiveContainer width="100%" height="100%"><BarChart data={customers} margin={chartMargin} onClick={(event) => event?.activePayload?.[0]?.payload?.monthKey && onMonth?.(String(event.activePayload[0].payload.monthKey))}>
          <defs><pattern id="returning-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#94A3B8" /><line x1="0" y1="0" x2="0" y2="7" stroke="#FFFFFF" strokeWidth="2" /></pattern></defs>
          <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} /><Legend iconType="square" wrapperStyle={{ fontSize: 10 }} />
          <Bar dataKey="ลูกค้าใหม่" stackId="customers" fill="#2563EB" /><Bar dataKey="ลูกค้าเก่า" stackId="customers" fill="url(#returning-hatch)" radius={[4, 4, 0, 0]} />
        </BarChart></ResponsiveContainer><EmptyChart show={overallEmpty} />
      </div></article>
    </div>

    <article className="chart-card solution-comparison-card"><div className="section-title"><div><h2>TA / TS แยกตามประเภทงาน</h2><p>เปรียบเทียบงาน Access และ Time Attendance บนแกนเดือนเดียวกัน</p></div></div>
      <div className="solution-comparison"><ComparisonChart title="Access" data={access} onMonth={onMonth} /><ComparisonChart title="Time Attendance" data={timeAttendance} onMonth={onMonth} /></div>
    </article>

    <ThailandInstallationMap records={records} year={year} onOpenRecords={onProvince} />
  </section>;
}
