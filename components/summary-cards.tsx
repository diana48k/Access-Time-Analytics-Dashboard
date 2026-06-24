import { Ban, Cpu, DoorOpen, ListChecks, MapPinned, Wrench } from "lucide-react";
import { summaryMetrics } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

export type SummaryDrilldown = "all" | "install" | "onsite" | "attention" | "machines" | "doors";

export function SummaryCards({
  records,
  onDrilldown,
}: {
  records: WorkRecord[];
  onDrilldown?: (target: SummaryDrilldown) => void;
}) {
  const metrics = summaryMetrics(records);
  const cards: {
    id: SummaryDrilldown;
    label: string;
    value: string | number;
    icon: typeof ListChecks;
    tone: string;
    detail: string;
  }[] = [
    { id: "all", label: "รายการทั้งหมด", value: metrics.total, icon: ListChecks, tone: "blue", detail: "ในชุดข้อมูลปัจจุบัน" },
    { id: "install", label: "งานติดตั้ง", value: metrics.install, icon: Wrench, tone: "okay", detail: "สถานะ INSTALL" },
    { id: "onsite", label: "งาน Onsite", value: metrics.onsite, icon: MapPinned, tone: "good", detail: "บริการนอกสถานที่" },
    { id: "attention", label: "ยกเลิก / เลื่อน", value: metrics.canceled, icon: Ban, tone: "risk", detail: `${metrics.attention} รายการควรติดตาม` },
    { id: "machines", label: "จำนวนเครื่อง", value: metrics.machines.toLocaleString(), icon: Cpu, tone: "neutral", detail: "รวมทุกสถานะ" },
    { id: "doors", label: "จำนวนประตู", value: metrics.doors.toLocaleString(), icon: DoorOpen, tone: "neutral", detail: "รวมทุกสถานะ" },
  ];
  return (
    <section className="summary-grid" aria-label="ข้อมูลสรุป">
      {cards.map(({ id, label, value, icon: Icon, tone, detail }) => (
        <button className="summary-card summary-button" key={label} onClick={() => onDrilldown?.(id)} type="button">
          <div className={`summary-icon ${tone}`}><Icon size={20} /></div>
          <p>{label}</p><strong>{value}</strong><span>{detail}</span>
        </button>
      ))}
    </section>
  );
}
