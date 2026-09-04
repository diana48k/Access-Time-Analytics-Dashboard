export type DivisionGroup = "TA" | "TS" | "ไม่ระบุ";
export type SolutionType = "Access" | "Time Attendance" | "ไม่ระบุ";
export type ThailandRegion = "ภาคเหนือ" | "ภาคตะวันออกเฉียงเหนือ" | "ภาคกลาง" | "ภาคตะวันออก" | "ภาคตะวันตก" | "ภาคใต้" | "ไม่ระบุ";

export type WorkRecord = {
  id: string;
  date: string;
  dateLabel: string;
  customerId: string;
  customer: string;
  status: string;
  refNo: string;
  machines: number;
  doors: number;
  customerType: string;
  bigProduct: string;
  product: string;
  division: string;
  technician: string;
  area: string;
  province: string;
  region: ThailandRegion;
  divisionGroup: DivisionGroup;
  solutionType: SolutionType;
  scannerModels: string[];
  bigProductModels: string[];
  note: string;
};

export type DashboardPayload = {
  records: WorkRecord[];
  fetchedAt: string;
  source: string;
  rowCount: number;
};
