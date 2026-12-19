"use client";

import Link from "next/link";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Truck,
  ShoppingBasket,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

export default function CartPage() {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const { t } = useLanguage();

  if (items.length === 0) {
    return (
      <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden py-20">
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-gold/10 blur-[120px]" />

        <div className="container-luxury relative flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-gold/25 bg-gold/5">
            <ShoppingBag className="h-10 w-10 text-gold" />
          </div>

          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            BUNYERA EXPRESS
          </p>

          <h1 className="mt-4 font-serif text-3xl text-ivory sm:text-5xl">
            {t.cart.emptyTitle}
          </h1>

          <p className="mt-4 max-w-md text-sm leading-7 text-white/45">
            {t.cart.emptyDesc}
          </p>

          <Link
            href="/menu"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-gold px-8 py-4 text-xs font-bold uppercase tracking-[0.15em] text-midnight transition-all hover:bg-gold-light hover:shadow-gold-glow"
          >
            <ShoppingBasket className="h-4 w-4" />
            {t.cart.exploreBtn}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden pb-20">
      <div className="pointer-events-none absolute -right-40 top-0 h-[450px] w-[450px] rounded-full bg-gold/[0.06] blur-[130px]" />

      <section className="container-luxury relative pt-14 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-8">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-9 bg-gold" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
                {t.cart.eyebrow}
              </p>
            </div>

            <h1 className="font-serif text-4xl text-ivory sm:text-5xl">
              {t.cart.title}
            </h1>

            <p className="mt-3 text-sm text-white/40">
              {items.length} items in your collection
            </p>
          </div>

          <button
            onClick={clearCart}
            className="inline-flex items-center gap-2 rounded-full border border-red-400/20 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-red-300/70 transition-all hover:border-red-400/50 hover:bg-red-400/10 hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.cart.clear}
          </button>
        </div>

        <div className="mt-9 grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-xl text-ivory">
                Your selection
              </h2>
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/35">
                ORDER ITEMS
              </span>
            </div>

            {items.map((item, index) => (
              <div
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-white/[0.09] bg-[#151518] p-4 transition-all duration-300 hover:border-gold/30 sm:p-5"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-32">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <span className="absolute bottom-2 left-2 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[8px] uppercase tracking-wider text-gold backdrop-blur-md">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-gold/70">
                        ITEM 0{index + 1}
                      </p>

                      <h3 className="mt-2 font-serif text-xl text-ivory">
                        {item.name}
                      </h3>

                      <p className="mt-1 text-sm text-white/40">
                        {Number(item.price).toLocaleString('uz-UZ')} so'm / dona
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center rounded-full border border-white/10 bg-black/20 p-1">
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-gold hover:text-midnight"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>

                        <span className="w-9 text-center text-sm font-semibold text-ivory">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-gold hover:text-midnight"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <p className="font-serif text-xl text-gold">
                          $
                          {(
                            Number(item.price) * Number(item.quantity)
                          ).toLocaleString('uz-UZ')} so'm
                        </p>

                        <button
                          onClick={() => removeItem(item._id)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/35 transition-all hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link
              href="/menu"
              className="inline-flex items-center gap-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:text-gold-light"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue shopping
            </Link>
          </div>

          <aside className="sticky top-28 h-fit overflow-hidden rounded-2xl border border-gold/25 bg-[#151518]">
            <div className="border-b border-white/10 p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 bg-gold/10">
                  <ShoppingBag className="h-4 w-4 text-gold" />
                </div>

                <div>
                  <p className="font-serif text-xl text-ivory">
                    {t.cart.summary}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-white/35">
                    BUNYERA ORDER SUMMARY
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-7">
              <div className="space-y-4 border-b border-white/10 pb-5 text-sm">
                <div className="flex justify-between gap-3 text-white/45">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-medium text-ivory">
                    {subtotal.toLocaleString('uz-UZ')} so'm
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-white/45">
                  <span className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-gold" />
                    {t.cart.delivery}
                  </span>

                  <span className="font-medium text-ivory">
                    {deliveryFee === 0
                      ? t.cart.free
                      : `${deliveryFee.toLocaleString('uz-UZ')} so'm`}
                  </span>
                </div>
              </div>

              <div className="flex items-end justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.15em] text-white/50">
                  {t.cart.total}
                </span>

                <span className="font-serif text-3xl text-gold">
                  {total.toLocaleString('uz-UZ')} so'm
                </span>
              </div>

              <p className="text-xs leading-6 text-white/35">
                {t.cart.note}
              </p>

              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-gold px-5 py-4 text-[11px] font-bold uppercase tracking-[0.16em] text-midnight transition-all duration-300 hover:bg-gold-light hover:shadow-gold-glow"
              >
                {t.cart.checkout}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-[9px] uppercase tracking-[0.13em] text-white/35">
                <ShieldCheck className="h-4 w-4 text-gold" />
                Secure checkout
              </div>

              <div className="flex items-center justify-center gap-2 text-[9px] text-gold/60">
                <Sparkles className="h-3.5 w-3.5" />
                Crafted for your satisfaction
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
