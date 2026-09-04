"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, MessageSquareWarning, Tags, UsersRound, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { feedbackAnalytics, type FeedbackCategory } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const issueColors = ["#DC2626", "#EA580C", "#CA8A04", "#64748B", "#94A3B8", "#2563EB", "#BFBFBF"];

export function FeedbackView({ records, year, onOpenRecord }: {
  records: WorkRecord[];
  year: number;
  onOpenRecord?: (record: WorkRecord) => void;
}) {
  const analytics = useMemo(() => feedbackAnalytics(records, year), [records, year]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FeedbackCategory | "">("");
  useEffect(() => { setSelectedMonth(""); setSelectedCategory(""); }, [year]);

  const displayedIssues = analytics.issues.filter(({ record, categories }) =>
    (!selectedMonth || record.date.slice(0, 7) === selectedMonth) && (!selectedCategory || categories.includes(selectedCategory)),
  );
  const topCategory = analytics.categoryRanking[0];

  function selectMonth(payload?: { monthKey?: string }) {
    if (payload?.monthKey) setSelectedMonth((current) => current === payload.monthKey ? "" : payload.monthKey || "");
  }

  function selectCategory(category: FeedbackCategory) {
    setSelectedCategory((current) => current === category ? "" : category);
  }

  return <section className="feedback-page">
    <div className="feedback-hero"><div><span>FEEDBACK &amp; ISSUE INSIGHTS</span><h2>Feedback และหมายเหตุ</h2><p>ประมวลผลจากข้อความในช่อง “หมายเหตุ” ของตารางงานทุกสถานะ ปี {year}</p></div>
      <div className="feedback-kpis">
        <article><MessageSquareWarning /><span>งานที่มีปัญหา</span><strong>{analytics.totalIssues.toLocaleString()}</strong><small>งานที่มีหมายเหตุไม่ว่าง</small></article>
        <article><UsersRound /><span>ลูกค้าที่ได้รับผลกระทบ</span><strong>{analytics.affectedCustomers.toLocaleString()}</strong><small>ลูกค้าไม่ซ้ำ</small></article>
        <article><Tags /><span>ปัญหาที่พบบ่อยที่สุด</span><strong title={topCategory?.name}>{topCategory?.name || "-"}</strong><small>{topCategory ? `${topCategory.value} งาน` : "ยังไม่มีข้อมูล"}</small></article>
        <article><CalendarClock /><span>เดือนที่พบมากที่สุด</span><strong>{analytics.peakMonth?.issues ? analytics.peakMonth.month : "-"}</strong><small>{analytics.peakMonth?.issues || 0} งาน</small></article>
      </div>
    </div>

    <div className="feedback-chart-grid">
      <article className="chart-card feedback-monthly-card"><div className="section-title"><div><h2>งานที่เกิดปัญหารายเดือน</h2><p>นับใบงานที่มีหมายเหตุ · คลิกเดือนเพื่อกรองรายละเอียด</p></div>{selectedMonth ? <button className="inline-clear" onClick={() => setSelectedMonth("")}><X size={13} />ทุกเดือน</button> : null}</div><div className="feedback-chart-body">
        <ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} onClick={(event) => selectMonth(event?.activePayload?.[0]?.payload)}>
          <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fontSize: 10, fill: "#8C8C8C" }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#8C8C8C" }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} งาน`, "มีปัญหา"]} contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
          <Bar dataKey="issues" radius={[5, 5, 0, 0]}>{analytics.monthly.map((month) => <Cell key={month.monthKey} fill={!selectedMonth || selectedMonth === month.monthKey ? "#EA580C" : "#FED7AA"} className="clickable-chart-segment" />)}</Bar>
        </BarChart></ResponsiveContainer>
        {!analytics.totalIssues ? <div className="chart-empty">ไม่พบหมายเหตุในปีและตัวกรองที่เลือก</div> : null}
      </div></article>

      <article className="chart-card feedback-ranking-card"><div className="section-title"><div><h2>ปัญหายอดฮิต</h2><p>หนึ่งงานอาจอยู่ได้มากกว่าหนึ่งหมวด · คลิกเพื่อกรอง</p></div>{selectedCategory ? <button className="inline-clear" onClick={() => setSelectedCategory("")}><X size={13} />ทุกหมวด</button> : null}</div><div className="feedback-ranking">
        {analytics.categoryRanking.map((item, index) => <button className={selectedCategory === item.name ? "active" : ""} key={item.name} onClick={() => selectCategory(item.name)}><b>{index + 1}</b><span>{item.name}</span><strong>{item.value.toLocaleString()} งาน</strong><i style={{ width: `${Math.max(7, item.value / Math.max(1, analytics.categoryRanking[0]?.value || 1) * 100)}%`, background: issueColors[index % issueColors.length] }} /></button>)}
        {!analytics.categoryRanking.length ? <p className="empty-copy">ไม่พบหมวดปัญหา</p> : null}
      </div></article>
    </div>

    <article className="chart-card repeated-feedback-card"><div className="section-title"><div><h2>ข้อความปัญหาที่พบซ้ำ</h2><p>จัดกลุ่มข้อความหมายเหตุที่เหมือนกันหลังตัดช่องว่างและตัวพิมพ์</p></div></div>
      {analytics.topNotes.length ? <div className="repeated-feedback-list">{analytics.topNotes.map((item, index) => <div key={`${item.note}-${index}`}><b>{index + 1}</b><p>{item.note}</p><strong>{item.count.toLocaleString()} ครั้ง</strong></div>)}</div> : <p className="empty-copy">ไม่พบข้อความหมายเหตุ</p>}
    </article>

    <article className="chart-card feedback-detail-card"><div className="section-title"><div><h2>รายละเอียดปัญหา</h2><p>{displayedIssues.length.toLocaleString()} งาน{selectedMonth || selectedCategory ? " ตามตัวกรองที่เลือก" : " ทั้งหมด"}</p></div>{selectedMonth || selectedCategory ? <button className="inline-clear" onClick={() => { setSelectedMonth(""); setSelectedCategory(""); }}><X size={13} />ล้างตัวกรอง</button> : null}</div>
      <div className="feedback-table-scroll"><table><thead><tr><th>วันที่ / RefNo</th><th>ลูกค้า</th><th>สถานะ / Division</th><th>หมวดปัญหา</th><th>รายละเอียดหมายเหตุ</th></tr></thead><tbody>{displayedIssues.map(({ record, categories }) => <tr key={record.id} onClick={() => onOpenRecord?.(record)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") onOpenRecord?.(record); }}><td><strong>{record.dateLabel}</strong><small>{record.refNo}</small></td><td>{record.customer}</td><td><strong>{record.status}</strong><small>{record.divisionGroup}</small></td><td><div className="feedback-tags">{categories.map((category) => <span key={category}>{category}</span>)}</div></td><td className="feedback-note">{record.note}</td></tr>)}</tbody></table></div>
      <div className="feedback-mobile-list">{displayedIssues.map(({ record, categories }) => <button key={record.id} onClick={() => onOpenRecord?.(record)}><div><strong>{record.customer}</strong><span>{record.dateLabel} · {record.refNo}</span></div><p>{record.note}</p><small>{categories.join(" · ")}</small></button>)}</div>
      {!displayedIssues.length ? <p className="empty-copy">ไม่พบรายละเอียดตามตัวกรองที่เลือก</p> : null}
    </article>

    <p className="analytics-footnote">การจัดหมวดใช้ keyword จากข้อความหมายเหตุจริงแบบหลายป้าย ยอดรวมของหมวดปัญหาจึงอาจมากกว่าจำนวนใบงาน แต่ยอด “งานที่มีปัญหา” จะนับแต่ละใบงานเพียงครั้งเดียว</p>
  </section>;
}
