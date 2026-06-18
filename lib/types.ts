export type WorkRecord = {
  id: string;
  date: string;
  dateLabel: string;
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
  note: string;
};

export type DashboardPayload = {
  records: WorkRecord[];
  fetchedAt: string;
  source: string;
  rowCount: number;
};
