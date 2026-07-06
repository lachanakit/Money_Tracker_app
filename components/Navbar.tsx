"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wallet, LayoutDashboard, Receipt, LogOut, Loader2, Menu, X } from "lucide-react";
import type { Profile } from "@/types";

interface NavbarProps {
  profile: Profile;
}

const NAV_LINKS = [
  { href: "/dashboard", label: "ภาพรวม", icon: LayoutDashboard },
  { href: "/dashboard/transactions", label: "รายการ", icon: Receipt },
];

export default function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname();
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  const handleSignOut = async (): Promise<void> => {
    setIsSigningOut(true);
    try {
      const response = await fetch("/api/auth/signout", { method: "POST" });
      window.location.href = response.url || "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  const displayName = profile.fullName ?? profile.email;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-base)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        {/* ✨ เปลี่ยนเป็นโทนสี Mint */}
        <Link href="/dashboard" className="flex items-center gap-2 text-[var(--color-mint-300)]">
          <Wallet size={20} />
          <span className="text-sm font-bold tracking-wide text-[var(--color-mint-100)]">
            MONEY TRACKER
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-[var(--color-mint-900)] text-[var(--color-mint-200)]"
                    : "text-[var(--color-mint-200)]/60 hover:text-[var(--color-mint-200)]"
                }`}
              >
                <Icon size={16} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="text-sm text-[var(--color-mint-200)]/70">{displayName}</span>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-sm font-medium text-[var(--color-mint-200)] transition hover:border-[var(--color-mint-500)] disabled:opacity-60"
          >
            {isSigningOut ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />}
            ออกจากระบบ
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="text-[var(--color-mint-200)] sm:hidden"
          aria-label="เปิดเมนู"
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isMenuOpen ? (
        <div className="border-t border-[var(--color-border-subtle)] px-6 py-4 sm:hidden">
          <p className="mb-3 text-sm text-[var(--color-mint-200)]/70">{displayName}</p>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--color-mint-200)] hover:bg-[var(--color-mint-900)]"
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2.5 text-sm font-medium text-[var(--color-mint-200)] hover:border-[var(--color-mint-500)]"
            >
              {isSigningOut ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />}
              ออกจากระบบ
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}