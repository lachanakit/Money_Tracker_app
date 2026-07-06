import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import "./globals.css";

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-kanit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Money Tracker | บันทึกรายรับ-รายจ่าย",
  description: "แอปบันทึกรายรับ-รายจ่ายส่วนตัว พร้อมเก็บสลิปหลักฐานการเงิน",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={kanit.variable}>
      <body className="min-h-screen bg-[var(--color-bg-base)] font-kanit antialiased">
        {children}
      </body>
    </html>
  );
}
