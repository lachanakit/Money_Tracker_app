"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { UserPlus, Mail, Lock, User, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function RegisterPage() {
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState<boolean>(false);

  const handleRegister = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMessage(mapAuthError(error.message));
        return;
      }

      setIsRegistered(true);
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

  const handleGoogleRegister = async (): Promise<void> => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMessage(mapAuthError(error.message));
        setIsSubmitting(false);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ กรุณาลองใหม่อีกครั้ง");
      }
      setIsSubmitting(false);
    }
  };

  if (isRegistered) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        {/* 🧼 กล่องข้อความเมื่อลงทะเบียนสำเร็จ ใช้คลาสมาตรฐานแบบคลีน */}
        <div className="w-full max-w-md rounded-xl border border-border-subtle bg-bg-surface p-8 text-center">
          <CheckCircle2 size={40} className="mx-auto mb-4 text-income" />
          <h1 className="mb-2 text-xl font-bold text-mint-100">ลงทะเบียนสำเร็จ</h1>
          <p className="text-sm text-mint-200/70">
            กรุณาตรวจสอบอีเมลของคุณเพื่อยืนยันการลงทะเบียน ก่อนเข้าสู่ระบบ
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-mint-500 px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-mint-400"
          >
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-bg-surface p-8">
        <div className="mb-8 text-center">
          {/* ✨ ปรับหัวข้อเป็นเฉดสี Mint */}
          <h1 className="text-2xl font-bold text-mint-100">ลงทะเบียน</h1>
          <p className="mt-2 text-sm text-mint-200/70">
            สร้างบัญชีใหม่เพื่อเริ่มบันทึกรายรับ-รายจ่าย
          </p>
        </div>

        {errorMessage ? (
          <div className="mb-5 rounded-lg border border-expense/40 bg-expense/10 px-4 py-3 text-sm text-expense">
            {errorMessage}
          </div>
        ) : null}

        {/* ✨ ปรับเส้นขอบตอน Hover ของปุ่ม Google เป็นสี Mint 500 */}
        <button
          type="button"
          onClick={handleGoogleRegister}
          disabled={isSubmitting}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-black/20 px-4 py-3 text-sm font-medium text-mint-100 transition hover:border-mint-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <GoogleIcon />
          ลงทะเบียนด้วย Google
        </button>

        <div className="mb-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-border-subtle" />
          <span className="text-xs text-mint-200/50">หรือ</span>
          <span className="h-px flex-1 bg-border-subtle" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Input: ชื่อ-นามสกุล */}
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-mint-200/80">
              ชื่อ-นามสกุล
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-black/20 px-3.5 py-2.5 focus-within:border-mint-500 transition">
              <User size={16} className="text-mint-400" />
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="สมชาย ใจดี"
                className="w-full bg-transparent text-sm text-mint-100 outline-none placeholder:text-mint-200/30"
              />
            </div>
          </div>

          {/* Input: อีเมล */}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-mint-200/80">
              อีเมล
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-black/20 px-3.5 py-2.5 focus-within:border-mint-500 transition">
              <Mail size={16} className="text-mint-400" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-sm text-mint-100 outline-none placeholder:text-mint-200/30"
              />
            </div>
          </div>

          {/* Input: รหัสผ่าน */}
          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-mint-200/80">
              รหัสผ่าน
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-black/20 px-3.5 py-2.5 focus-within:border-mint-500 transition">
              <Lock size={16} className="text-mint-400" />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full bg-transparent text-sm text-mint-100 outline-none placeholder:text-mint-200/30"
              />
            </div>
          </div>

          {/* ✨ ปุ่มลงทะเบียนสีเขียวมิ้นต์นีออน */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-mint-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-mint-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
            ลงทะเบียน
          </button>
        </form>

        {/* ✨ ลิงก์สลับไปหน้า Login เปลี่ยนเป็นเฉดสี Mint */}
        <p className="mt-6 text-center text-sm text-mint-200/70">
          มีบัญชีอยู่แล้ว?{" "}
          <Link href="/login" className="font-medium text-mint-400 hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </main>
  );
}

function mapAuthError(message: string): string {
  if (message.includes("User already registered")) {
    return "อีเมลนี้ถูกใช้ลงทะเบียนแล้ว";
  }
  if (message.includes("Password should be at least")) {
    return "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
  }
  return message;
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4c-7.7 0-14.4 4.4-17.7 10.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.5-2.1 14.3-5.6l-6.6-5.6c-2 1.5-4.6 2.4-7.7 2.4-5.2 0-9.6-3.3-11.3-8l-6.6 5.1C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.6 5.6C41.6 36 44 30.6 44 24c0-1.3-.1-2.7-.4-3.5z"
      />
    </svg>
  );
}