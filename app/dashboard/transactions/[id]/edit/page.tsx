import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import TransactionForm from "@/components/TransactionForm";
import { mapTransactionRow, type TransactionRow } from "@/types";

const RECEIPT_BUCKET = "receipts";
const SIGNED_URL_TTL_SECONDS = 3600;

interface EditTransactionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTransactionPage({ params }: EditTransactionPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("transactions")
    .select("id, user_id, kind, amount, category, note, transaction_date, receipt_path, created_at, updated_at")
    .eq("id", id)
    .single();

  if (error || !row) {
    notFound();
  }

  const transaction = mapTransactionRow(row as TransactionRow);

  let receiptUrl: string | null = null;
  if (transaction.receiptPath) {
    const { data: signedData } = await supabase.storage
      .from(RECEIPT_BUCKET)
      .createSignedUrl(transaction.receiptPath, SIGNED_URL_TTL_SECONDS);
    receiptUrl = signedData?.signedUrl ?? null;
  }

  return <TransactionForm mode="edit" initialTransaction={transaction} initialReceiptUrl={receiptUrl} />;
}
