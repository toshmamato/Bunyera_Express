"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, Bike, ArrowLeft, LoaderCircle, Receipt } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

export default function ReceiptPage() {
  const { id } = useParams();
  const { lang } = useLanguage();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const ru = lang === "ru";
  const en = lang === "en";

  useEffect(() => {
    if (!id) return;
    apiFetch(`/v2/orders/track/${encodeURIComponent(id)}`)
      .then((data) => setOrder(data?.order || data))
      .catch((err) => setError(err.message || "Buyurtma topilmadi."));
  }, [id]);

  const money = (value) =>
    `${new Intl.NumberFormat("uz-UZ").format(Number(value) || 0)} so'm`;

  if (!order && !error) {
    return (
      <main className="container-luxury flex min-h-[65vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-gold" />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="container-luxury py-20 text-center text-ivory">
        {error}
        <Link href="/menu" className="mt-5 block text-gold">Menu</Link>
      </main>
    );
  }

  const items = order.items || [];
  const pricing = order.pricing || {};
  const total = pricing.total ?? order.totalAmount ?? 0;

  return (
    <main className="container-luxury py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap justify-between gap-3 print:hidden">
          <Link href="/menu" className="btn-outline-gold px-4 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
            {ru ? "Меню" : en ? "Menu" : "Menu"}
          </Link>
          <button onClick={() => window.print()} className="btn-gold px-4 py-2 text-xs">
            <Printer className="h-4 w-4" />
            {ru ? "Печать / PDF" : en ? "Print / PDF" : "Chop etish / PDF"}
          </button>
        </div>

        <article className="border border-gold/30 bg-surface p-6 sm:p-10">
          <div className="text-center">
            <Receipt className="mx-auto h-10 w-10 text-gold" />
            <p className="mt-4 text-xs tracking-[0.3em] text-gold">BUNYERA EXPRESS</p>
            <h1 className="mt-3 font-serif text-3xl text-ivory">
              {ru ? "Квитанция" : en ? "Order receipt" : "Buyurtma cheki"}
            </h1>
            <p className="mt-3 text-sm text-muted">
              {order.orderNumber || order.orderCode || id}
            </p>
          </div>

          <div className="my-7 border-y border-white/10 py-5 text-sm">
            <div className="flex justify-between gap-4 py-1">
              <span className="text-muted">{ru ? "Дата" : en ? "Date" : "Sana"}</span>
              <span className="text-ivory">
                {order.createdAt ? new Date(order.createdAt).toLocaleString() : "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span className="text-muted">{ru ? "Клиент" : en ? "Customer" : "Mijoz"}</span>
              <span className="text-ivory">{order.customer?.name || "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span className="text-muted">{ru ? "Телефон" : en ? "Phone" : "Telefon"}</span>
              <span className="text-ivory">{order.customer?.phone || "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-1">
              <span className="text-muted">{ru ? "Адрес" : en ? "Address" : "Manzil"}</span>
              <span className="max-w-[65%] text-right text-ivory">{order.customer?.address || "—"}</span>
            </div>
          </div>

          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-gold">
            {ru ? "Товары" : en ? "Items" : "Mahsulotlar"}
          </h2>

          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item._id || index} className="flex justify-between gap-4 text-sm">
                <div>
                  <p className="text-ivory">
                    {typeof item.name === "object"
                      ? item.name?.[lang] || item.name?.uz || "Mahsulot"
                      : item.name || "Mahsulot"}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {item.quantity} × {money(item.price)}
                  </p>
                </div>
                <span className="whitespace-nowrap text-ivory">
                  {money(Number(item.price) * Number(item.quantity))}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between text-muted">
              <span>{ru ? "Доставка" : en ? "Delivery" : "Yetkazib berish"}</span>
              <span>{money(pricing.deliveryFee)}</span>
            </div>
            {Number(pricing.discount) > 0 && (
              <div className="flex justify-between text-muted">
                <span>{ru ? "Скидка" : en ? "Discount" : "Chegirma"}</span>
                <span>-{money(pricing.discount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-white/10 pt-4 text-lg font-semibold text-gold">
              <span>{ru ? "Итого" : en ? "Total" : "Jami"}</span>
              <span>{money(total)}</span>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted">
            {ru ? "Спасибо за заказ!" : en ? "Thank you for your order!" : "Buyurtmangiz uchun rahmat!"}
          </p>
        </article>

        <Link
          href={`/track/${encodeURIComponent(id)}`}
          className="btn-gold mt-6 flex w-full justify-center py-4 print:hidden"
        >
          <Bike className="h-5 w-5" />
          {ru ? "Отследить курьера" : en ? "Track delivery" : "Kuryerni kuzatish"}
        </Link>
      </div>
    </main>
  );
}
