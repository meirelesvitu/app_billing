export type Role = 'admin' | 'standard';

export interface UserProfile {
  uid: string;
  role: Role;
  name: string;
  email: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';
export type FlowType = 'RECEBIMENTO' | 'PAGAMENTO';
export type TransactionStatus = 'PENDING' | 'PAID' | 'RECEIVED';

export interface Category {
  id: string;
  name: string;
  group: 'Uso e Consumo' | 'Mensalidades Fixas' | 'Outras';
  active: boolean;
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  flow: FlowType;
  amountCents: number;
  categoryId: string;
  description: string;
  paymentMethod?: string;
  status?: TransactionStatus;
}

export interface DashboardSummary {
  totalIncomeCents: number;
  totalExpenseCents: number;
  receivedCents: number;
  paidCents: number;
  balanceCents: number;
  monthlySeries: Array<{ month: string; incomeCents: number; expenseCents: number }>;
  byCategory: Array<{ name: string; amountCents: number }>;
}
