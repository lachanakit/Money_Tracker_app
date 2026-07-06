"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Loader2, Save, Upload, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
  type TransactionKind,
} from "@/types";

const RECEIPT_BUCKET = "receipts";
const MAX_RECEIPT_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface TransactionFormProps {
  mode: "create" | "edit";
  initialTransaction?: Transaction;
  initialReceiptUrl?: string | null;
}

export default function TransactionForm({
  mode,
  initialTransaction,
  initialReceiptUrl = null,
}: TransactionFormProps) {
  const router = useRouter();

  const [kind, setKind] = useState<TransactionKind>(initialTransaction?.kind ?? "expense");
  const [amount, setAmount] = useState<string>(
    initialTransaction ? String(initialTransaction.amount) : ""
  );
  const [category, setCategory] = useState<string>(initialTransaction?.category ?? "");
  const [note, setNote] = useState<string>(initialTransaction?.note ?? "");
  const [transactionDate, setTransactionDate] = useState<string>(
    initialTransaction?.transactionDate ?? new Date().toISOString().slice(0, 10)
  );
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(initialReceiptUrl);
  const [removeExistingReceipt, setRemoveExistingReceipt] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const categoryOptions = kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setReceiptFile(null);
      return;
    }

    if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
      setErrorMessage("รองรับไฟล์รูปภาพ JPG, PNG หรือ WEBP เท่านั้น");
      return;
    }

    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setErrorMessage("ขนาดไฟล์ต้องไม่เกิน 5MB");
      return;
    }

    setErrorMessage(null);
    setRemoveExistingReceipt(false);
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const handleRemoveReceipt = (): void => {
    setReceiptFile(null);
    setReceiptPreview(null);
    setRemoveExistingReceipt(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage("กรุณาระบุจำนวนเงินให้ถูกต้อง");
      return;
    }

    if (!category) {
      setErrorMessage("กรุณาเลือกหมวดหมู่");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;

      if (!session) {
        setErrorMessage("เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง");
        router.push("/login");
        return;
      }

      const userId = session.user.id;
      let receiptPath: string | null = initialTransaction?.receiptPath ?? null;

      if (removeExistingReceipt && initialTransaction?.receiptPath) {
        await supabase.storage.from(RECEIPT_BUCKET).remove([initialTransaction.receiptPath]);
        receiptPath = null;
      }

      if (receiptFile) {
        const fileExtension = receiptFile.name.split(".").pop() ?? "jpg";
        const newPath = `${userId}/${crypto.randomUUID()}.${fileExtension}`;

        const { error: uploadError } = await supabase.storage
          .from(RECEIPT_BUCKET)
          .upload(newPath, receiptFile, { contentType: receiptFile.type });

        if (uploadError) {
          setErrorMessage("ไม่สามารถอัปโหลดสลิปได้ กรุณาลองใหม่อีกครั้ง");
          return;
        }

        if (initialTransaction?.receiptPath && initialTransaction.receiptPath !== newPath) {
          await supabase.storage.from(RECEIPT_BUCKET).remove([initialTransaction.receiptPath]);
        }

        receiptPath = newPath;
      }

      if (mode === "create") {
        const { error: insertError } = await supabase.from("transactions").insert({
          user_id: userId,
          kind,
          amount: parsedAmount,
          category,
          note: note.trim() === "" ? null : note.trim(),
          transaction_date: transactionDate,
          receipt_path: receiptPath,
        });

        if (insertError) {
          setErrorMessage("ไม่สามารถบันทึกรายการได้ กรุณาลองใหม่อีกครั้ง");
          return;
        }
      } else {
        if (!initialTransaction) {
          setErrorMessage("ไม่พบรายการที่ต้องการแก้ไข");
          return;
        }

        const { error: updateError } = await supabase
          .from("transactions")
          .update({
            kind,
            amount: parsedAmount,
            category,
            note: note.trim() === "" ? null : note.trim(),
            transaction_date: transactionDate,
            receipt_path: receiptPath,
          })
          .eq("id", initialTransaction.id);

        if (updateError) {
          setErrorMessage("ไม่สามารถบันทึกการแก้ไขได้ กรุณาลองใหม่อีกครั้ง");
          return;
        }
      }

      router.push("/dashboard/transactions");
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      {/* ✨ เปลี่ยนสีกราฟิก/ปุ่มย้อนกลับเป็น Mint */}
      <Link
        href="/dashboard/transactions"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--color-mint-200)]/70 hover:text-[var(--color-mint-100)]"
      >
        <ArrowLeft size={15} />
        กลับไปหน้ารายการ
      </Link>

      <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 sm:p-8">
        <h1 className="mb-6 text-xl font-bold text-[var(--color-mint-100)]">
          {mode === "create" ? "บันทึกรายการใหม่" : "แก้ไขรายการ"}
        </h1>

        {errorMessage ? (
          <div className="mb-5 rounded-lg border border-[var(--color-expense)]/40 bg-[var(--color-expense)]/10 px-4 py-3 text-sm text-[var(--color-expense)]">
            {errorMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              ประเภทรายการ
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setKind("expense");
                  setCategory("");
                }}
                className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  kind === "expense"
                    ? "border-[var(--color-expense)] bg-[var(--color-expense)]/10 text-[var(--color-expense)]"
                    : "border-[var(--color-border-subtle)] text-[var(--color-mint-200)]/60"
                }`}
              >
                รายจ่าย
              </button>
              <button
                type="button"
                onClick={() => {
                  setKind("income");
                  setCategory("");
                }}
                className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  kind === "income"
                    ? "border-[var(--color-income)] bg-[var(--color-income)]/10 text-[var(--color-income)]"
                    : "border-[var(--color-border-subtle)] text-[var(--color-mint-200)]/60"
                }`}
              >
                รายรับ
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="amount" className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              จำนวนเงิน (บาท)
            </label>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-[var(--color-border-subtle)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--color-mint-100)] outline-none placeholder:text-[var(--color-mint-200)]/30 focus:border-[var(--color-mint-500)]"
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              หมวดหมู่
            </label>
            <select
              id="category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-subtle)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--color-mint-100)] outline-none focus:border-[var(--color-mint-500)]"
            >
              <option value="" disabled>
                เลือกหมวดหมู่
              </option>
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="transactionDate" className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              วันที่
            </label>
            <input
              id="transactionDate"
              type="date"
              required
              value={transactionDate}
              onChange={(event) => setTransactionDate(event.target.value)}
              className="w-full rounded-lg border border-[var(--color-border-subtle)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--color-mint-100)] outline-none focus:border-[var(--color-mint-500)] [color-scheme:dark]"
            />
          </div>

          <div>
            <label htmlFor="note" className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              โน้ต (ไม่บังคับ)
            </label>
            <textarea
              id="note"
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="รายละเอียดเพิ่มเติม"
              className="w-full resize-none rounded-lg border border-[var(--color-border-subtle)] bg-black/20 px-3.5 py-2.5 text-sm text-[var(--color-mint-100)] outline-none placeholder:text-[var(--color-mint-200)]/30 focus:border-[var(--color-mint-500)]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--color-mint-200)]/80">
              สลิปหลักฐาน (ไม่บังคับ)
            </span>

            {receiptPreview ? (
              <div className="relative inline-block">
                <Image
                  src={receiptPreview}
                  alt="ตัวอย่างสลิป"
                  width={120}
                  height={120}
                  unoptimized
                  className="h-28 w-28 rounded-lg border border-[var(--color-border-subtle)] object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveReceipt}
                  className="absolute -right-2 -top-2 rounded-full bg-[var(--color-expense)] p-1 text-black"
                  aria-label="ลบรูปสลิป"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              /* ✨ เปลี่ยนกรอบอัปโหลดสลิปเป็นธีมสี Mint */
              <label
                htmlFor="receipt"
                className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--color-border-subtle)] text-[var(--color-mint-200)]/50 transition hover:border-[var(--color-mint-500)] hover:text-[var(--color-mint-300)]"
              >
                <Upload size={18} />
                <span className="text-[11px]">แนบรูปสลิป</span>
              </label>
            )}

            <input
              id="receipt"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* ✨ ปุ่มบันทึกรายการเปลี่ยนเป็นสี Mint เขียวนีออน */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-mint-500)] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[var(--color-mint-400)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            บันทึกรายการ
          </button>
        </form>
      </div>
    </div>
  );
}