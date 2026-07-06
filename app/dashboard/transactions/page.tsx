import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import TransactionList from "@/components/TransactionList";
import { mapTransactionRow, type Transaction, type TransactionRow } from "@/types";
import type { TransactionWithReceiptUrl } from "@/components/TransactionList";

const RECEIPT_BUCKET = "receipts";
const SIGNED_URL_TTL_SECONDS = 3600;

export default async function TransactionsPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id ?? "";

  const { data: rows, error } = await supabase
    .from("transactions")
    .select("id, user_id, kind, amount, category, note, transaction_date, receipt_path, created_at, updated_at")
    .eq("user_id", userId)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  const transactions: Transaction[] = rows ? (rows as TransactionRow[]).map(mapTransactionRow) : [];

  const transactionsWithReceipts: TransactionWithReceiptUrl[] = await Promise.all(
    transactions.map(async (transaction) => {
      if (!transaction.receiptPath) {
        return { ...transaction, receiptUrl: null };
      }

      const { data: signedData } = await supabase.storage
        .from(RECEIPT_BUCKET)
        .createSignedUrl(transaction.receiptPath, SIGNED_URL_TTL_SECONDS);

      return { ...transaction, receiptUrl: signedData?.signedUrl ?? null };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-pink-100)]">รายการทั้งหมด</h1>
          <p className="mt-1 text-sm text-[var(--color-pink-200)]/70">
            รายการรายรับ-รายจ่ายทั้งหมดของคุณ พร้อมสลิปแนบ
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

      {error ? (
        <div className="rounded-lg border border-[var(--color-expense)]/40 bg-[var(--color-expense)]/10 px-4 py-3 text-sm text-[var(--color-expense)]">
          ไม่สามารถโหลดรายการได้ กรุณาลองใหม่อีกครั้ง
        </div>
      ) : (
        <TransactionList initialTransactions={transactionsWithReceipts} />
      )}
    </div>
  );
}
