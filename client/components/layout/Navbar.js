"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Wallet,
  Users,
  Bike,
  Shield,
  Menu,
  X,
  Utensils,
  Home,
  UserRound,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { lang, setLang } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Bosh sahifa", icon: Home },
    { href: "/menu", label: "Menyu", icon: Utensils },
    { href: "/profile", label: "Profil", icon: UserRound },
    { href: "/group/GRP-2026", label: "Guruh", icon: Users },
    { href: "/courier", label: "Kuryer", icon: Bike },
    { href: "/admin", label: "Admin", icon: Shield },
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const LanguageButtons = ({ mobile = false }) => (
    <div
      className={`flex items-center rounded-full border border-white/10 bg-white/[0.03] p-1 ${
        mobile ? "w-fit" : ""
      }`}
    >
      {["uz", "ru", "en"].map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase transition-all ${
            lang === code
              ? "bg-gold text-midnight shadow-gold-glow"
              : "text-muted hover:text-ivory"
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gold/15 bg-midnight/90 shadow-luxury backdrop-blur-2xl">
        <div className="container-luxury">
          <div className="flex h-[76px] items-center justify-between gap-4 lg:h-[88px]">
            <Link
              href="/"
              className="group flex shrink-0 flex-col"
              onClick={() => setMobileOpen(false)}
            >
              <span className="font-serif text-xl tracking-[0.08em] text-ivory transition-colors group-hover:text-gold sm:text-2xl">
                BUNYERA <span className="text-gold">EXPRESS</span>
              </span>
              <span className="mt-1 text-[8px] uppercase tracking-[0.34em] text-gold/65">
                Beyond Fast · Beyond Taste
              </span>
            </Link>

            <nav className="hidden items-center gap-5 xl:flex 2xl:gap-7">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-2 py-3 text-[10px] font-semibold uppercase tracking-[0.17em] transition-colors ${
                      active
                        ? "text-gold"
                        : "text-ivory/65 hover:text-gold"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 text-gold/70" />
                    {item.label}
                    <span
                      className={`absolute bottom-0 left-0 h-px bg-gold transition-all duration-300 ${
                        active ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden sm:block">
                <LanguageButtons />
              </div>
              <Link
                href="/profile"
                aria-label="Profilni ochish"
                title="Profil"
                className={`group flex h-10 items-center gap-2 rounded-full border px-3 transition-all duration-300 ${
                  pathname.startsWith("/profile")
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-gold/30 bg-white/[0.03] text-ivory hover:border-gold hover:bg-gold/10 hover:text-gold"
                }`}
              >
                <UserRound className="h-4 w-4 text-gold transition-transform group-hover:scale-110" />
                <span className="hidden text-[10px] font-bold uppercase tracking-wider sm:inline">
                  Profil
                </span>
              </Link>

              <Link
                href="/cart"
                aria-label="Savatni ochish"
                className="group relative flex h-10 items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.07] px-3.5 text-ivory transition-all duration-300 hover:border-gold hover:bg-gold/15"
              >
                <ShoppingBag className="h-4 w-4 text-gold transition-transform group-hover:scale-110" />
                <span className="hidden text-[10px] font-bold uppercase tracking-wider sm:inline">
                  Savat
                </span>
                {itemCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-black text-midnight">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((value) => !value)}
                aria-label={mobileOpen ? "Menyuni yopish" : "Menyuni ochish"}
                aria-expanded={mobileOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-ivory transition-colors hover:border-gold/40 hover:text-gold xl:hidden"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 top-[76px] z-40 overflow-y-auto border-t border-gold/15 bg-midnight/98 px-5 pb-10 pt-6 backdrop-blur-2xl xl:hidden">
          <nav className="mx-auto flex max-w-lg flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-4 rounded-xl border px-4 py-4 transition-all ${
                    active
                      ? "border-gold/30 bg-gold/10 text-gold"
                      : "border-white/5 text-ivory/75 hover:border-gold/20 hover:bg-white/[0.03]"
                  }`}
                >
                  <Icon className="h-5 w-5 text-gold" />
                  <span className="text-xs font-semibold uppercase tracking-[0.15em]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
              <Link
                href="/profile"
                aria-label="Profilni ochish"
                title="Profil"
                className={`group flex h-10 items-center gap-2 rounded-full border px-3 transition-all duration-300 ${
                  pathname.startsWith("/profile")
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-gold/30 bg-white/[0.03] text-ivory hover:border-gold hover:bg-gold/10 hover:text-gold"
                }`}
              >
                <UserRound className="h-4 w-4 text-gold transition-transform group-hover:scale-110" />
                <span className="hidden text-[10px] font-bold uppercase tracking-wider sm:inline">
                  Profil
                </span>
              </Link>

            <Link
              href="/cart"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-xl border border-gold/30 bg-gold/[0.07] px-4 py-4 text-gold"
            >
              <span className="flex items-center gap-4">
                <ShoppingBag className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.15em]">
                  Savat
                </span>
              </span>
              <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-black text-midnight">
                {itemCount}
              </span>
            </Link>

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                Tilni tanlang
              </p>
              <LanguageButtons mobile />
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
