"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2, ImageOff, Loader2, Receipt } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import type { Transaction } from "@/types";

export interface TransactionWithReceiptUrl extends Transaction {
  receiptUrl: string | null;
}

interface TransactionListProps {
  initialTransactions: TransactionWithReceiptUrl[];
}

const RECEIPT_BUCKET = "receipts";

export default function TransactionList({ initialTransactions }: TransactionListProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionWithReceiptUrl[]>(initialTransactions);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleDelete = async (transaction: TransactionWithReceiptUrl): Promise<void> => {
    const isConfirmed = window.confirm(`ต้องการลบรายการ "${transaction.category}" ใช่หรือไม่?`);
    if (!isConfirmed) {
      return;
    }

    setErrorMessage(null);
    setDeletingId(transaction.id);

    try {
      const supabase = createClient();

      if (transaction.receiptPath) {
        await supabase.storage.from(RECEIPT_BUCKET).remove([transaction.receiptPath]);
      }

      const { error } = await supabase.from("transactions").delete().eq("id", transaction.id);

      if (error) {
        setErrorMessage("ไม่สามารถลบรายการได้ กรุณาลองใหม่อีกครั้ง");
        return;
      }

      setTransactions((prev) => prev.filter((item) => item.id !== transaction.id));
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-6 py-16 text-center">
        {/* ✨ เปลี่ยนเป็นสีกลุ่ม Mint */}
        <Receipt size={28} className="text-[var(--color-mint-700)]" />
        <p className="text-sm text-[var(--color-mint-200)]/60">ยังไม่มีรายการบันทึกไว้</p>
        <Link
          href="/dashboard/transactions/new"
          className="text-sm font-medium text-[var(--color-mint-400)] hover:underline"
        >
          เริ่มบันทึกรายการแรก
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage ? (
        <div className="rounded-lg border border-[var(--color-expense)]/40 bg-[var(--color-expense)]/10 px-4 py-3 text-sm text-[var(--color-expense)]">
          {errorMessage}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {transactions.map((transaction) => (
            <li key={transaction.id} className="flex items-center gap-4 px-5 py-4">
              <button
                type="button"
                onClick={() => transaction.receiptUrl && setPreviewUrl(transaction.receiptUrl)}
                disabled={!transaction.receiptUrl}
                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-black/30 disabled:cursor-default"
                aria-label={transaction.receiptUrl ? "ดูสลิป" : "ไม่มีสลิปแนบ"}
              >
                {transaction.receiptUrl ? (
                  <Image
                    src={transaction.receiptUrl}
                    alt={`สลิปของรายการ ${transaction.category}`}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                ) : (
                  /* ✨ เปลี่ยนไอคอน ImageOff เป็นเฉด Mint เข้ม */
                  <ImageOff size={16} className="text-[var(--color-mint-700)]" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                {/* ✨ ปรับสีหัวข้อและรายละเอียดเป็นกลุ่ม Mint */}
                <p className="truncate text-sm font-medium text-[var(--color-mint-100)]">
                  {transaction.category}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--color-mint-200)]/50">
                  {formatThaiDate(transaction.transactionDate)}
                  {transaction.note ? ` · ${transaction.note}` : ""}
                </p>
              </div>

              <span
                className={`shrink-0 text-sm font-semibold ${
                  transaction.kind === "income"
                    ? "text-[var(--color-income)]"
                    : "text-[var(--color-expense)]"
                }`}
              >
                {transaction.kind === "income" ? "+" : "-"}
                {formatCurrency(transaction.amount)}
              </span>

              <div className="flex shrink-0 items-center gap-1.5">
                {/* ✨ เปลี่ยนสีของปุ่มแก้ไข (Pencil) และเอฟเฟกต์โฮเวอร์เป็นสีกลุ่ม Mint */}
                <Link
                  href={`/dashboard/transactions/${transaction.id}/edit`}
                  className="rounded-lg p-2 text-[var(--color-mint-300)] transition hover:bg-[var(--color-mint-900)]"
                  aria-label="แก้ไขรายการ"
                >
                  <Pencil size={16} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(transaction)}
                  disabled={deletingId === transaction.id}
                  className="rounded-lg p-2 text-[var(--color-expense)] transition hover:bg-[var(--color-expense)]/10 disabled:opacity-50"
                  aria-label="ลบรายการ"
                >
                  {deletingId === transaction.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {previewUrl ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
          onClick={() => setPreviewUrl(null)}
        >
          {/* ✨ ปรับเส้นขอบพรีวิวรูปสลิปให้เป็นสี Mint หม่น */}
          <div className="relative max-h-[85vh] max-w-lg overflow-hidden rounded-xl border border-[var(--color-mint-800)]">
            <Image
              src={previewUrl}
              alt="ตัวอย่างสลิป"
              width={600}
              height={800}
              className="h-full w-full object-contain"
              unoptimized
            />
          </div>
        </div>
      ) : null}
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