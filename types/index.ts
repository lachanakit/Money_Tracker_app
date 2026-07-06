export type TransactionKind = "income" | "expense";

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  userId: string;
  kind: TransactionKind;
  amount: number;
  category: string;
  note: string | null;
  transactionDate: string;
  receiptPath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  kind: TransactionKind;
  amount: number;
  category: string;
  note: string | null;
  transaction_date: string;
  receipt_path: string | null;
  created_at: string;
  updated_at: string;
}

export function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

export function mapTransactionRow(row: TransactionRow): Transaction {
  return {
    id: row.id,
    userId: row.user_id,
    kind: row.kind,
    amount: row.amount,
    category: row.category,
    note: row.note,
    transactionDate: row.transaction_date,
    receiptPath: row.receipt_path,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export const EXPENSE_CATEGORIES: readonly string[] = [
  "อาหาร",
  "เดินทาง",
  "ที่อยู่อาศัย",
  "ช้อปปิ้ง",
  "สุขภาพ",
  "บันเทิง",
  "การศึกษา",
  "สาธารณูปโภค",
  "อื่นๆ",
];

export const INCOME_CATEGORIES: readonly string[] = [
  "เงินเดือน",
  "ธุรกิจ",
  "ลงทุน",
  "ของขวัญ",
  "อื่นๆ",
];
