import { CalendarDays, RefreshCw } from "lucide-react";

export function Header({ fetchedAt, refreshing, title, subtitle, onRefresh }: {
  fetchedAt?: string; refreshing: boolean; title: string; subtitle: string; onRefresh: () => void;
}) {
  const updated = fetchedAt
    ? new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short" }).format(new Date(fetchedAt))
    : "กำลังอัปเดต";
  return (
    <header className="topbar">
      <div>
        <p className="breadcrumb">Access-Time Analytics / <span>{title}</span></p>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
      </div>
      <div className="header-actions">
        <div className="updated-pill"><CalendarDays size={17} /><span>อัปเดตล่าสุด<br /><strong>{updated}</strong></span></div>
        <button className="primary-button" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw size={17} className={refreshing ? "spin" : ""} />{refreshing ? "กำลังรีเฟรช" : "รีเฟรชข้อมูล"}
        </button>
      </div>
    </header>
  );
}
