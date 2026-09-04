"use client";

import { useEffect, useMemo, useState } from "react";
import { Boxes, CalendarDays, Cpu, ListChecks } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { productAnalytics, type ProductKind } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const barColors = ["#2563EB", "#64748B", "#94A3B8"];

export function ProductAnalyticsView({ records, year, kind, onMonth, onModel }: {
  records: WorkRecord[];
  year: number;
  kind: ProductKind;
  onMonth?: (month: string) => void;
  onModel?: (model: string) => void;
}) {
  const analytics = useMemo(() => productAnalytics(records, year, kind), [records, year, kind]);
  const latestMonthWithData = analytics.months.findLastIndex((month) => month.jobs > 0);
  const defaultMonth = latestMonthWithData >= 0 ? latestMonthWithData : (year === new Date().getFullYear() ? new Date().getMonth() : 0);
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  useEffect(() => setSelectedMonth(defaultMonth), [defaultMonth, year, kind]);
  const monthRanking = analytics.topByMonth[selectedMonth];
  const isScanner = kind === "scanner";
  const title = isScanner ? "Scanner Products" : "Big Products";
  const unitLabel = isScanner ? "เครื่อง" : "ชิ้น";
  const rankingData = isScanner ? monthRanking.models : analytics.modelBreakdown.slice(0, 10).map((item, index) => ({ ...item, rank: index + 1 }));

  function selectMonth(payload: { monthIndex?: number; monthKey?: string } | undefined) {
    if (payload?.monthIndex === undefined) return;
    setSelectedMonth(payload.monthIndex);
  }

  return <section className="product-page">
    <div className="product-hero"><div><span>PRODUCT ANALYTICS</span><h2>{title}</h2><p>{isScanner ? "วิเคราะห์จำนวนเครื่อง รุ่นที่ติดตั้ง และ Top 3 รุ่นยอดนิยมรายเดือน" : "วิเคราะห์จำนวน Big Product รายเดือนและสัดส่วนตามรุ่น"}</p></div>
      <div className="product-kpis">
        <article><Cpu /><span>ติดตั้งรวม</span><strong>{analytics.totalUnits.toLocaleString()}</strong><small>{unitLabel} · เฉพาะ INSTALL</small></article>
        <article><Boxes /><span>จำนวนรุ่น</span><strong>{analytics.modelCount.toLocaleString()}</strong><small>รุ่นไม่ซ้ำในปี {year}</small></article>
        <article><ListChecks /><span>ใบงานสินค้า</span><strong>{analytics.totalJobs.toLocaleString()}</strong><small>รายการที่ระบุรุ่น</small></article>
        <article><CalendarDays /><span>เดือนล่าสุดที่เลือก</span><strong>{monthRanking.month}</strong><small>{monthRanking.units.toLocaleString()} {unitLabel}</small></article>
      </div>
    </div>

    <div className="product-chart-grid">
      <article className="chart-card product-monthly-card"><div className="section-title"><div><h2>จำนวนติดตั้งรายเดือน</h2><p>คลิกแท่งกราฟเพื่อดูรุ่นของเดือนนั้นและเปิดรายการงาน</p></div></div><div className="product-chart-body">
        <ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.months} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} onClick={(event) => selectMonth(event?.activePayload?.[0]?.payload)}>
          <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8C8C8C" }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#8C8C8C" }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} ${unitLabel}`, "จำนวนติดตั้ง"]} contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
          <Bar dataKey="units" radius={[5, 5, 0, 0]}>{analytics.months.map((month) => <Cell key={month.monthKey} fill={month.monthIndex === selectedMonth ? "#2563EB" : "#CBD5E1"} className="clickable-chart-segment" />)}</Bar>
        </BarChart></ResponsiveContainer>
        {!analytics.totalJobs ? <div className="chart-empty">ไม่พบรายการสินค้าที่ติดตั้งในปีและตัวกรองที่เลือก</div> : null}
      </div></article>

      <article className="chart-card product-ranking-card"><div className="section-title"><div><h2>{isScanner ? `Top 3 รุ่นยอดนิยม · ${monthRanking.month}` : "รุ่นที่ติดตั้งมากที่สุด"}</h2><p>อันดับจากจำนวนใบงานที่พบรุ่นสินค้า หากเท่ากันเรียงตามชื่อรุ่น</p></div></div>
        {rankingData.length ? <div className="product-ranking-list">{rankingData.map((item, index) => <button key={item.name} onClick={() => onModel?.(item.name)}><b>{index + 1}</b><span title={item.name}>{item.name}</span><strong>{item.value.toLocaleString()} งาน</strong><i style={{ width: `${Math.max(8, item.value / Math.max(1, rankingData[0].value) * 100)}%`, background: barColors[index % barColors.length] }} /></button>)}</div> : <p className="empty-copy">ไม่พบรุ่นสินค้าในช่วงที่เลือก</p>}
        {monthRanking.jobs ? <button className="secondary-button month-detail-button" onClick={() => onMonth?.(monthRanking.monthKey)}>เปิดรายการเดือน {monthRanking.month}</button> : null}
      </article>
    </div>

    {!isScanner ? <article className="chart-card model-breakdown-card"><div className="section-title"><div><h2>รายละเอียด Big Product ตามรุ่น</h2><p>จำนวนใบงานติดตั้งที่พบแต่ละรุ่น</p></div></div><div className="model-table"><div className="model-table-head"><span>อันดับ</span><span>รุ่น / ประเภท</span><span>จำนวนงาน</span></div>{analytics.modelBreakdown.map((item, index) => <button key={item.name} onClick={() => onModel?.(item.name)}><span>{index + 1}</span><strong>{item.name}</strong><b>{item.value.toLocaleString()}</b></button>)}</div></article> : null}

    <p className="analytics-footnote">{isScanner ? "ยอดรวมอ้างอิงคอลัมน์ “จำนวนเครื่อง”; อันดับรุ่นนับจำนวนใบงานที่พบชื่อรุ่น" : "ยอด Big Product ใช้จำนวนประตูเป็นจำนวนชิ้น และใช้ 1 ชิ้นต่อใบงานเมื่อไม่ได้ระบุจำนวนประตู; อันดับรุ่นนับจำนวนใบงาน"}</p>
  </section>;
}
