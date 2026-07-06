import Link from "next/link";
import { Receipt, TrendingUp, ShieldCheck, ArrowRight } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    redirect("/dashboard");
  }

  return (
    <main className="relative overflow-hidden">
      {/* ✨ เปลี่ยนสีกริดพื้นหลังเป็นสี Mint นีออน */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, var(--color-mint-500) 0px, var(--color-mint-500) 1px, transparent 1px, transparent 28px)",
        }}
      />

      <section className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pt-20 pb-16 text-center sm:pt-28">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-mint-800 bg-bg-surface px-4 py-1.5 text-xs tracking-wide text-mint-300">
          <Receipt size={14} />
          <span>จดทุกบิล เพิ่มวินัยการเก็บเงิน</span>
        </div>

        <h1 className="animate-rise text-5xl font-bold leading-[1.05] tracking-tight text-mint-100 sm:text-7xl">
          นับทุกยอด
          <br />
          {/* ✨ เปลี่ยนแสงสะท้อน (Glow Effect) เป็นสีเขียวมิ้นต์ */}
          <span className="text-mint-400 [text-shadow:0_0_28px_var(--color-mint-600)]">
            ควบคุมการเงิน
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base text-mint-200/80 sm:text-lg">
          บันทึกรายรับ-รายจ่ายพร้อมแนบรูปสลิป เก็บทุกหลักฐานไว้ในที่เดียว
          ปลอดภัยด้วยระบบสมาชิกส่วนตัวเเบบเรียลไทม์
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/register"
            className="group inline-flex items-center justify-center gap-2 rounded-lg bg-mint-500 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-mint-400"
          >
            เริ่มบันทึกฟรี
            <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-mint-700 bg-transparent px-7 py-3.5 text-sm font-semibold text-mint-200 transition hover:border-mint-500 hover:text-mint-100"
          >
            เข้าสู่ระบบ
          </Link>
        </div>

        <div className="animate-fade-in mt-16 w-full max-w-sm">
          <ReceiptMock />
        </div>
      </section>

      <section className="relative mx-auto grid max-w-5xl grid-cols-1 gap-4 px-6 pb-24 sm:grid-cols-3">
        <FeatureCard
          icon={<Receipt size={20} />}
          title="แนบสลิปได้ทันที"
          description="ถ่ายรูปหรืออัปโหลดสลิปแนบกับทุกรายการ เก็บหลักฐานไว้ค้นหาย้อนหลังได้เสมอ"
        />
        <FeatureCard
          icon={<TrendingUp size={20} />}
          title="เห็นยอดคงเหลือชัดเจน"
          description="สรุปรายรับ รายจ่าย และยอดคงเหลือ อัปเดตทันทีที่มีการบันทึกรายการใหม่"
        />
        <FeatureCard
          icon={<ShieldCheck size={20} />}
          title="ข้อมูลเป็นของคุณคนเดียว"
          description="ระบบสมาชิกและสิทธิ์การเข้าถึงข้อมูลถูกจำกัดไว้เฉพาะบัญชีของคุณเท่านั้น"
        />
      </section>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-surface p-6 text-left">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-mint-900 text-mint-300">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold text-mint-100">{title}</h3>
      <p className="text-sm leading-relaxed text-mint-200/70">{description}</p>
    </div>
  );
}

function ReceiptMock() {
  const rows: Array<{ label: string; amount: string; income?: boolean }> = [
    { label: "เงินเดือน", amount: "+50,000.00", income: true },
    { label: "ชาบู", amount: "-8,000.00" },
    { label: "น้ำอัดลม", amount: "-2,000.00" },
    { label: "ขนม", amount: "-10,000.00" },
  ];

  return (
    /* ✨ ปรับพื้นหลังใบเสร็จให้อมเขียวอ่อนนิดๆ เข้ากับคุมโทน และเปลี่ยนเงาเรืองแสงด้านหลังให้เป็นสีมิ้นต์ */
    <div className="relative mx-auto rounded-sm bg-[#ecf4f2] px-6 py-6 text-left font-mono text-[13px] text-black shadow-[0_20px_60px_-15px_rgba(0,255,183,0.25)]">
      <div className="mb-3 text-center text-sm font-bold tracking-widest">MONEY TRACKER</div>
      <div className="mb-3 border-t border-dashed border-black/40" />
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between py-0.5">
          <span>{row.label}</span>
          <span className={row.income ? "text-emerald-700" : "text-rose-700"}>{row.amount}</span>
        </div>
      ))}
      <div className="my-3 border-t border-dashed border-black/40" />
      <div className="flex items-center justify-between text-sm font-bold">
        <span>คงเหลือ</span>
        <span>30,000.00</span>
      </div>

      <div
        className="absolute -bottom-2 left-0 right-0 h-4"
        style={{
          backgroundImage:
            "radial-gradient(circle at 8px 0, transparent 8px, #0a0c10 8px)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 -8px",
        }}
      />
    </div>
  );
}