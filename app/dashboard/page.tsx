import Link from "next/link";
import { ArrowDownCircle, ArrowUpCircle, Wallet, Plus, Receipt } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import {
  mapTransactionRow,
  type Transaction,
  type TransactionRow,
  type TransactionSummary,
} from "@/types";

export default async function DashboardOverviewPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id ?? "";

  const { data: allRows } = await supabase
    .from("transactions")
    .select("kind, amount")
    .eq("user_id", userId);

  const summary: TransactionSummary = { totalIncome: 0, totalExpense: 0, balance: 0 };

  if (allRows) {
    for (const row of allRows as Array<{ kind: "income" | "expense"; amount: number }>) {
      if (row.kind === "income") {
        summary.totalIncome += row.amount;
      } else {
        summary.totalExpense += row.amount;
      }
    }
    summary.balance = summary.totalIncome - summary.totalExpense;
  }

  const { data: recentRows } = await supabase
    .from("transactions")
    .select("id, user_id, kind, amount, category, note, transaction_date, receipt_path, created_at, updated_at")
    .eq("user_id", userId)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5);

  const recentTransactions: Transaction[] = recentRows
    ? (recentRows as TransactionRow[]).map(mapTransactionRow)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-pink-100)]">ภาพรวมการเงิน</h1>
          <p className="mt-1 text-sm text-[var(--color-pink-200)]/70">
            สรุปยอดรายรับ-รายจ่ายทั้งหมดของคุณ
          </p>
        </div>
        <Link
          href="/dashboard/transactions/new"
          className="flex items-center gap-1.5 rounded-lg bg-[var(--color-pink-500)] px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-[var(--color-pink-400)]"
        >
          <Plus size={16} />
          บันทึกรายการ
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="รายรับทั้งหมด"
          amount={summary.totalIncome}
          icon={<ArrowUpCircle size={20} />}
          accentClass="text-[var(--color-income)]"
        />
        <SummaryCard
          label="รายจ่ายทั้งหมด"
          amount={summary.totalExpense}
          icon={<ArrowDownCircle size={20} />}
          accentClass="text-[var(--color-expense)]"
        />
        <SummaryCard
          label="ยอดคงเหลือ"
          amount={summary.balance}
          icon={<Wallet size={20} />}
          accentClass="text-[var(--color-pink-300)]"
        />
      </div>

      <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-6 py-4">
          <h2 className="text-sm font-semibold text-[var(--color-pink-100)]">รายการล่าสุด</h2>
          <Link
            href="/dashboard/transactions"
            className="text-xs font-medium text-[var(--color-pink-400)] hover:underline"
          >
            ดูทั้งหมด
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Receipt size={28} className="text-[var(--color-pink-700)]" />
            <p className="text-sm text-[var(--color-pink-200)]/60">ยังไม่มีรายการบันทึกไว้</p>
            <Link
              href="/dashboard/transactions/new"
              className="text-sm font-medium text-[var(--color-pink-400)] hover:underline"
            >
              เริ่มบันทึกรายการแรก
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {recentTransactions.map((transaction) => (
              <li key={transaction.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm font-medium text-[var(--color-pink-100)]">
                    {transaction.category}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-pink-200)]/50">
                    {formatThaiDate(transaction.transactionDate)}
                    {transaction.note ? ` · ${transaction.note}` : ""}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    transaction.kind === "income"
                      ? "text-[var(--color-income)]"
                      : "text-[var(--color-expense)]"
                  }`}
                >
                  {transaction.kind === "income" ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  amount,
  icon,
  accentClass,
}: {
  label: string;
  amount: number;
  icon: React.ReactNode;
  accentClass: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
      <div className={`mb-3 inline-flex ${accentClass}`}>{icon}</div>
      <p className="text-xs text-[var(--color-pink-200)]/60">{label}</p>
      <p className={`mt-1 text-xl font-bold ${accentClass}`}>{formatCurrency(amount)}</p>
    </div>
  );
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    amount
  );
}

function formatThaiDate(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric" }).format(
    date
  );
}
