"use client";

import {
  BarChart3, Bell, Boxes, Database, LayoutDashboard, MessageSquareWarning, PanelLeftClose, PanelLeftOpen, ScanLine, Settings, Sheet, Users,
} from "lucide-react";

export type ViewId = "overview" | "analytics" | "scanner-products" | "big-products" | "feedback" | "records" | "team" | "source" | "alerts" | "settings";

const items: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "ภาพรวม", icon: LayoutDashboard },
  { id: "analytics", label: "วิเคราะห์งาน", icon: BarChart3 },
  { id: "scanner-products", label: "Scanner Products", icon: ScanLine },
  { id: "big-products", label: "Big Products", icon: Boxes },
  { id: "feedback", label: "Feedback & หมายเหตุ", icon: MessageSquareWarning },
  { id: "records", label: "รายการทั้งหมด", icon: Sheet },
  { id: "team", label: "ทีมช่าง", icon: Users },
  { id: "source", label: "แหล่งข้อมูล", icon: Database },
  { id: "alerts", label: "การแจ้งเตือน", icon: Bell },
];

export function Sidebar({ activeView, collapsed, onSelect, onToggle }: {
  activeView: ViewId; collapsed: boolean; onSelect: (view: ViewId) => void; onToggle: () => void;
}) {
  return (
    <aside className={collapsed ? "sidebar collapsed" : "sidebar"}>
      <div className="brand-mark"><span>AT</span><strong>Access-Time</strong></div>
      <button className="sidebar-toggle" onClick={onToggle} aria-label={collapsed ? "แสดงเมนู" : "ซ่อนเมนู"} title={collapsed ? "แสดงเมนู" : "ซ่อนเมนู"}>
        {collapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={18} /><span>ซ่อนเมนู</span></>}
      </button>
      <nav aria-label="เมนูหลัก">
        {items.map(({ id, label, icon: Icon }) => (
          <button className={activeView === id ? "nav-item active" : "nav-item"} key={id} onClick={() => onSelect(id)} title={collapsed ? label : undefined}>
            <Icon size={20} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <button className={activeView === "settings" ? "nav-item settings active" : "nav-item settings"} onClick={() => onSelect("settings")} title={collapsed ? "ตั้งค่า" : undefined}>
        <Settings size={20} /><span>ตั้งค่า</span>
      </button>
    </aside>
  );
}
