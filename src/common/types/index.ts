// ─── Основные сущности ───────────────────────────────────────────────────────

export interface User {
  id: number;
  login: string;
  password: string;
  role: number;
  name: string;
  sto_id: number;
}

export interface STORecord {
  id: number;
  name: string;
  contacts: string;
  INN: string;
  OGRNIP: string;
  post_index: string;
  address: string;
  website: string;
  db_name: string;
  sub_date: string | null;
  logo_id: number | null;
  hour_price: number;
  paint_k: number;
  repair_k: number;
}

export interface Car {
  id: number;
  version: number;
  user_login: string;
  car_number: string | null;
  name: string | null;
  client_name: string | null;
  contacts: string | null;
  priem: string | null;
  in_plan: string | null;
  in_fact: string | null;
  out_plan: string | null;
  out_fact: string | null;
  price: number | null;
  paint: number | null;
  prepayment: number | null;
  info: string | null;
  pay_type: string | null;
  prepayment_paytipe: string | null;
  detail: boolean | null;
  is_deleted: boolean;
}

export interface Employee {
  id: number;
  full_name: string;
  position: string;
  hire_date: string;
  termination_date: string | null;
  image: number | null;
}

export interface Detail {
  id: number;
  version: number;
  user_login: string;
  car_id: number;
  name: string | null;
  price: number | null;
  cost_client: number | null;
  p_date: string | null;
  in_p: string | null;
  in_f: string | null;
  is_deleted: boolean;
}

export interface Salary {
  id: number;
  version: number;
  salary_type: string | null;
  salary_date: Date | string;
  employee_id: number | null;
  earned: number | null;
  is_deleted: boolean;
}

export interface SalaryCar {
  id: number;
  version: number;
  salary_type: string | null;
  car_id: number;
  salary_date: Date | string;
  employee_id: number | null;
  earned: number | null;
  is_deleted: boolean;
}

export interface Cost {
  id: number;
  version: number;
  expense_type: string | null;
  category: string | null;
  info: string | null;
  cost: number | null;
  payment_date: string | null;
  receipt_date: string | null;
  timestamp: Date | string | null;
  is_deleted: boolean;
}

export interface CarCost {
  id: number;
  version: number;
  expense_type: string | null;
  car_id: number;
  category: string | null;
  info: string | null;
  cost: number | null;
  payment_date: string | null;
  receipt_date: string | null;
  timestamp: Date | string | null;
  is_deleted: boolean;
}

export interface ReceivedItem {
  id: number;
  version: number;
  date: Date | string;
  amount: number | null;
  employee_id: number;
  info: string | null;
  type: string | null;
  is_deleted: boolean;
}

export interface Schedule {
  id: number;
  employee_id: number;
  work_hour_1: number | null;
  work_hour_2: number | null;
  work_hour_3: number | null;
  work_hour_4: number | null;
  work_hour_5: number | null;
  work_hour_6: number | null;
  work_hour_7: number | null;
  work_hour_8: number | null;
  work_date: Date | string;
}

export interface WorkDetail {
  id: number;
  version: number;
  car_id: number;
  name: string | null;
  repair_work: number | null;
  paint_work: number | null;
  total_cost: number | null;
  work_type: string | null;
  repair_hours: number | null;
  installation_hours: number | null;
  RS_hours: number | null;
  paint_hours: number | null;
  is_changed: boolean;
  is_deleted: boolean | null;
}

export interface ImageRecord {
  id: number;
  file: Buffer | null;
  mime: string | null;
}

export interface CashTransaction {
  id: number;
  user_id: number;
  withdrawal: number;
  info: string | null;
  withdrawal_date: Date | string;
}

export interface KpiItem {
  id: number;
  kpi: number;
}

// ─── Агрегатные типы ──────────────────────────────────────────────────────────

export interface ServiceDB {
  sto_id: number;
  Kpi: KpiItem[];
  cars: Car[];
  schedule: Schedule[];
  salary: Salary[];
  salaryCars: SalaryCar[];
  employees: Employee[];
  details: Detail[];
  costs: Cost[];
  carCosts: CarCost[];
  received: ReceivedItem[];
  work_details: WorkDetail[];
  images: ImageRecord[];
  cash_transactions: CashTransaction[];
}

// ─── Инфраструктурные типы ────────────────────────────────────────────────────

export interface ConnectionWrapper {
  query: (sql: string, params?: any, callback?: (err: Error | null, result: any) => void) => Promise<any>;
  connect: (callback: (err: Error | null) => void) => void;
  end: (callback?: () => void) => Promise<void>;
}

export interface JwtPayload {
  id: number;
  roles: number;
  db_name: number;
}

export interface AuthContext extends JwtPayload {
  token: string;
}

export interface MessageResponse {
  message: string;
}

export interface CreateDatabaseResult {
  success: boolean;
  message: string;
}

