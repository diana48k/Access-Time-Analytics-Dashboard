import { Ban, Cpu, DoorOpen, ListChecks, MapPinned, Wrench } from "lucide-react";
import { summaryMetrics } from "@/lib/analytics";
import type { WorkRecord } from "@/lib/types";

export function SummaryCards({ records }: { records: WorkRecord[] }) {
  const metrics = summaryMetrics(records);
  const cards = [
    { label: "รายการทั้งหมด", value: metrics.total, icon: ListChecks, tone: "blue", detail: "ในชุดข้อมูลปัจจุบัน" },
    { label: "งานติดตั้ง", value: metrics.install, icon: Wrench, tone: "okay", detail: "สถานะ INSTALL" },
    { label: "งาน Onsite", value: metrics.onsite, icon: MapPinned, tone: "good", detail: "บริการนอกสถานที่" },
    { label: "ยกเลิก / เลื่อน", value: metrics.canceled, icon: Ban, tone: "risk", detail: `${metrics.attention} รายการควรติดตาม` },
    { label: "จำนวนเครื่อง", value: metrics.machines.toLocaleString(), icon: Cpu, tone: "neutral", detail: "รวมทุกสถานะ" },
    { label: "จำนวนประตู", value: metrics.doors.toLocaleString(), icon: DoorOpen, tone: "neutral", detail: "รวมทุกสถานะ" },
  ];
  return (
    <section className="summary-grid" aria-label="ข้อมูลสรุป">
      {cards.map(({ label, value, icon: Icon, tone, detail }) => (
        <article className="summary-card" key={label}>
          <div className={`summary-icon ${tone}`}><Icon size={20} /></div>
          <p>{label}</p><strong>{value}</strong><span>{detail}</span>
        </article>
      ))}
    </section>
  );
}
