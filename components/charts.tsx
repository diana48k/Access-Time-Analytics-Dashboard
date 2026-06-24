"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { countBy, monthlyTrend, statusTone } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

const toneColors = { good: "#22C55E", okay: "#EAB308", attention: "#F97316", risk: "#EF4444", neutral: "#BFBFBF" };
const pieColors = ["#2563EB", "#4A7FF0", "#719AF4", "#98B5F7", "#BED0FA", "#DCE6FC"];

function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <article className="chart-card"><div className="section-title"><div><h2>{title}</h2><p>{description}</p></div></div><div className="chart-body">{children}</div></article>;
}

export function Charts({
  records,
  onStatus,
  onProduct,
  onMonth,
}: {
  records: WorkRecord[];
  onStatus?: (status: string) => void;
  onProduct?: (product: string) => void;
  onMonth?: (month: string) => void;
}) {
  const statuses = countBy(records, "status", 7);
  const products = countBy(records, "product", 6);
  const trend = monthlyTrend(records);
  return (
    <section className="chart-grid">
      <ChartCard title="งานตามสถานะ" description="เปรียบเทียบปริมาณงานแต่ละสถานะ">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={statuses} layout="vertical" margin={{ left: 12, right: 14 }} onClick={(event) => event?.activeLabel && onStatus?.(String(event.activeLabel))}>
            <CartesianGrid stroke="#E8E8E8" horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#9C9C9C" }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" width={82} tick={{ fontSize: 11, fill: "#6F6F6F" }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "#F6F6F6" }} contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={15}>
              {statuses.map((item) => <Cell key={item.name} fill={toneColors[statusTone(item.name)]} className="clickable-chart-segment" />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="สินค้าและโซลูชัน" description="สัดส่วนรายการสินค้าที่พบบ่อย">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={products} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={2} onClick={(entry) => onProduct?.(String(entry.name))}>
              {products.map((item, index) => <Cell key={item.name} fill={pieColors[index % pieColors.length]} className="clickable-chart-segment" />)}
            </Pie>
            <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="chart-legend">{products.slice(0, 4).map((item, index) => <button type="button" key={item.name} onClick={() => onProduct?.(item.name)}><i style={{ background: pieColors[index] }} />{item.name} ({item.value})</button>)}</div>
      </ChartCard>
      <ChartCard title="แนวโน้มรายเดือน" description="จำนวนรายการย้อนหลังสูงสุด 12 เดือน">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ left: -20, right: 10 }} onClick={(event) => event?.activeLabel && onMonth?.(String(event.activeLabel))}>
            <CartesianGrid stroke="#E8E8E8" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9C9C9C" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9C9C9C" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ border: "1px solid #E8E8E8", borderRadius: 10 }} />
            <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3, fill: "#2563EB" }} activeDot={{ r: 6, className: "clickable-chart-segment" }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </section>
  );
}
