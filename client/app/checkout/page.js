"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CreditCard, Banknote, ShieldCheck, ArrowRight, ShoppingBag,
  Wallet, Users, Clock, MessageSquare, Plus, Sparkles,
  MapPin, Phone, User, Tag, Gift, CheckCircle2, Truck,
  ChevronLeft, Utensils, Trash2
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://bunyera-express.onrender.com").replace(/\/api\/?$/, "");

const UPSELL_ITEMS = [
  { _id: "upsell-cola", name: "Coca-Cola 0.5L (Muzdek)", price: 12000 },
  { _id: "upsell-ayron", name: "Uy Ayroni (Rayhonli)", price: 14000 },
  { _id: "upsell-baklava", name: "Pistachio Baklava", price: 34000 },
];

const QUICK_NOTES = [
  "Eshikni sekin taqillating",
  "Salfetka va sanchqi ko'proq",
  "Qo'ng'iroq qilmasdan eshik oldida qoldiring",
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111114] px-4 py-3.5 text-sm text-ivory outline-none transition-all placeholder:text-white/25 focus:border-gold/70 focus:bg-[#17171b] focus:ring-2 focus:ring-gold/10";

const labelClass =
  "mb-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, addItem, clearCart, showToast } = useCart();
  const { lang } = useLanguage();

  const [submitting, setSubmitting] = useState(false);
  const [promoCode, setPromoCode] = useState("BUNYERA10");
  const [discount, setDiscount] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [useCashback, setUseCashback] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "+998901234567",
    address: "Chilonzor tumani, Toshkent",
    entrance: "2-podyezd, 4-qavat, Domofon: 45",
    deliveryNotes: "",
    scheduledTime: "Tezkor (30–40 daq)",
    paymentMethod: "demo",
  });



  if (!items || items.length === 0) {
    return (
      <section className="container-luxury flex min-h-[70vh] items-center justify-center py-20">
        <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#151518] px-6 py-14 text-center shadow-luxury sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-[90px]" />
          <div className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl border border-gold/20 bg-gold/10">
            <ShoppingBag className="h-9 w-9 text-gold" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            BUNYERA EXPRESS
          </p>
          <h1 className="mt-4 font-serif text-3xl text-ivory">
            Savatingiz hozircha bo'sh
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">
            Mazali taomlarimizni tanlang va buyurtmangizni bir necha qadamda rasmiylashtiring.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/menu" className="btn-gold">
              <Utensils className="h-4 w-4" />
              Menyuni ko'rish
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/group/GRP-2026" className="btn-outline-gold">
              Guruhli buyurtma
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const numericSubtotal = Number(subtotal) || 0;
  const deliveryFee = 8000;
  const cashbackApplied = 0;
  const finalTotal = Math.max(0, numericSubtotal + deliveryFee - discount - cashbackApplied);
  const cashbackEarned = Math.round(numericSubtotal * 0.05);

  const applyPromo = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v2/promos/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, subtotal: numericSubtotal }),
      });
      const data = await res.json();

      if (data.valid) {
        setDiscount(Number(data.discount || 0));
        showToast(`Promokod qo'llandi: -${Number(data.discount).toLocaleString()} so'm`);
      } else {
        setDiscount(0);
        showToast(data.message || "Promokod yaroqsiz", "error");
      }
    } catch {
      showToast("Promokodni tekshirib bo'lmadi", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("bunyera_token");
    if (!token) {
      showToast("Buyurtma berish uchun avval tizimga kiring.", "error");
      router.push("/login");
      return;
    }

    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      showToast("Ism, telefon va manzilni to'ldiring.", "error");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/api/v2/orders/v2`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            address: `${form.address} ${form.entrance ? `(${form.entrance})` : ""}`.trim(),
            coords: { lat: 41.2858, lng: 69.2036 }
          },
          items: items.map((item) => ({
            productId: item._id,
            quantity: Number(item.quantity)
          })),
          promoCode: discount > 0 ? promoCode : null,
          paymentMethod: form.paymentMethod,
          scheduledTime: form.scheduledTime,
          deliveryNotes: form.deliveryNotes
        })
      });

      const created = await res.json();

      if (!res.ok) {
        throw new Error(created.message || created.error || "Buyurtma yaratilmadi.");
      }

      if (!created.orderNumber) {
        throw new Error("Server buyurtma raqamini qaytarmadi.");
      }

      clearCart();
      showToast("Buyurtmangiz muvaffaqiyatli yaratildi!");
      router.push(`/receipt/${encodeURIComponent(created.orderNumber)}`);
    } catch (error) {
      showToast(error.message || "Xatolik yuz berdi. Savatingiz saqlab qolindi.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden pb-20 pt-8 sm:pt-12">
      <div className="pointer-events-none absolute left-[-180px] top-20 h-96 w-96 rounded-full bg-gold/[0.045] blur-[120px]" />
      <div className="pointer-events-none absolute right-[-180px] top-[500px] h-96 w-96 rounded-full bg-amber-700/[0.05] blur-[120px]" />

      <div className="container-luxury relative">
        <Link
          href="/cart"
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" />
          Savatga qaytish
        </Link>

        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-gold" />
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                Bunyera Express · Premium delivery
              </p>
            </div>
            <h1 className="font-serif text-3xl leading-tight text-ivory sm:text-5xl">
              Buyurtmani <span className="text-gradient-gold">rasmiylashtirish</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
              Yetkazib berish ma'lumotlarini kiriting va sevimli taomlaringizdan zavqlaning.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-ivory transition hover:border-gold/40"
            >
              <Wallet className="h-4 w-4 text-gold" />
              Hamyon
              <span className="font-semibold text-gold">{walletBalance.toLocaleString()} so'm</span>
            </Link>
            <Link
              href="/group/GRP-2026"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-ivory transition hover:border-gold/40"
            >
              <Users className="h-4 w-4 text-gold" />
              Guruhli buyurtma
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_380px] xl:gap-10">
          <div className="min-w-0 space-y-6">

            <div className="rounded-2xl border border-gold/20 bg-gradient-to-br from-gold/[0.09] to-transparent p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15">
                  <Sparkles className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-lg text-ivory">Buyurtmangiz bilan yaxshi ketadi</h2>
                  <p className="mt-1 text-xs text-muted">Yana bir mazali tanlov qo'shing</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {UPSELL_ITEMS.map((u) => (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => {
                      addItem({ ...u, quantity: 1 });
                      showToast(`${u.name} savatga qo'shildi`);
                    }}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111114]/80 p-3 text-left transition-all hover:border-gold/50 hover:bg-gold/[0.06]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium leading-5 text-ivory transition-colors group-hover:text-gold">
                        {u.name}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-gold">
                        +{u.price.toLocaleString()} so'm
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/20 bg-gold/10 transition group-hover:bg-gold group-hover:text-midnight">
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10">
                  <User className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ivory">Shaxsiy ma'lumotlar</h2>
                  <p className="mt-1 text-xs text-muted">Siz bilan bog'lanish uchun</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Ism va familiya</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/60" />
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Ismingizni kiriting"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Telefon raqam</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/60" />
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+998 90 123 45 67"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10">
                  <MapPin className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ivory">Yetkazib berish manzili</h2>
                  <p className="mt-1 text-xs text-muted">Kuryer sizni oson topishi uchun</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Ko'cha / Tuman</label>
                  <input
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Tuman, ko'cha, uy raqami"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Podyezd / Qavat / Domofon</label>
                  <input
                    value={form.entrance}
                    onChange={(e) => setForm({ ...form, entrance: e.target.value })}
                    placeholder="Masalan: 2-podyezd, 4-qavat, 45"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10">
                  <Truck className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ivory">Yetkazib berish vaqti</h2>
                  <p className="mt-1 text-xs text-muted">Buyurtmangiz qachon yetib borsin?</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {["Tezkor (30–40 daq)", "Bugun 21:30 ga", "Ertaga tushlik 13:00"].map((slot, index) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm({ ...form, scheduledTime: slot })}
                    className={`relative rounded-xl border p-4 text-left transition-all ${
                      form.scheduledTime === slot
                        ? "border-gold bg-gold/[0.09] text-ivory shadow-gold-glow"
                        : "border-white/10 bg-[#111114] text-muted hover:border-white/25"
                    }`}
                  >
                    {form.scheduledTime === slot && (
                      <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-gold" />
                    )}
                    <Clock className={`mb-3 h-5 w-5 ${form.scheduledTime === slot ? "text-gold" : "text-muted"}`} />
                    <span className="block pr-3 text-xs font-semibold leading-5">{slot}</span>
                    <span className="mt-1 block text-[10px] text-muted">
                      {index === 0 ? "Eng tez yetkazish" : index === 1 ? "Bugungi buyurtma" : "Oldindan rejalash"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10">
                  <MessageSquare className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ivory">Qo'shimcha izoh</h2>
                  <p className="mt-1 text-xs text-muted">Kuryer yoki oshxona uchun maxsus ko'rsatma</p>
                </div>
              </div>

              <input
                value={form.deliveryNotes}
                onChange={(e) => setForm({ ...form, deliveryNotes: e.target.value })}
                placeholder="Masalan: Salfetka va sous ko'proq soling..."
                className={inputClass}
              />

              <div className="mt-4 flex flex-wrap gap-2">
                {QUICK_NOTES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setForm({ ...form, deliveryNotes: tag })}
                    className={`rounded-full border px-3 py-2 text-[10px] transition-all ${
                      form.deliveryNotes === tag
                        ? "border-gold/60 bg-gold/10 text-gold"
                        : "border-white/10 bg-[#111114] text-muted hover:border-gold/40 hover:text-gold"
                    }`}
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/20 bg-gold/10">
                  <Gift className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-ivory">Bonuslar va chegirmalar</h2>
                  <p className="mt-1 text-xs text-muted">Promokod va keshbekdan foydalaning</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="relative">
                  <Tag className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/60" />
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="BUNYERA10 yoki BUNYERA20"
                    className={`${inputClass} pl-11`}
                  />
                </div>
                <button
                  type="button"
                  onClick={applyPromo}
                  className="btn-outline-gold min-h-[48px] px-6 text-xs"
                >
                  Promokodni qo'llash
                </button>
              </div>

              <button
                type="button"
                onClick={() => setUseCashback(!useCashback)}
                className={`mt-4 flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                  useCashback
                    ? "border-gold/50 bg-gold/[0.09]"
                    : "border-white/10 bg-[#111114] hover:border-gold/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/10">
                    <Wallet className="h-5 w-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ivory">
                      {useCashback ? "Keshbek faollashtirildi" : "Keshbekdan foydalanish"}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Hamyoningizda {walletBalance.toLocaleString()} so'm mavjud
                    </p>
                  </div>
                </div>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  useCashback ? "border-gold bg-gold text-midnight" : "border-white/20"
                }`}>
                  {useCashback && <CheckCircle2 className="h-4 w-4" />}
                </span>
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="font-serif text-xl text-ivory">To'lov usuli</h2>
                <p className="mt-1 text-xs text-muted">O'zingizga qulay usulni tanlang</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: "demo" })}
                  className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-all ${
                    form.paymentMethod === "demo"
                      ? "border-gold/60 bg-gold/[0.08]"
                      : "border-white/10 bg-[#111114] hover:border-white/25"
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10">
                    <CreditCard className="h-5 w-5 text-gold" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ivory">Demo karta</p>
                    <p className="mt-1 text-[10px] text-muted">Sinov rejimi — haqiqiy pul yechilmaydi</p>
                  </div>
                  {form.paymentMethod === "demo" && <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-gold" />}
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, paymentMethod: "cash" })}
                  className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-all ${
                    form.paymentMethod === "cash"
                      ? "border-gold/60 bg-gold/[0.08]"
                      : "border-white/10 bg-[#111114] hover:border-white/25"
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10">
                    <Banknote className="h-5 w-5 text-gold" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ivory">Naqd pul</p>
                    <p className="mt-1 text-[10px] text-muted">Kuryerga topshirasiz</p>
                  </div>
                  {form.paymentMethod === "cash" && <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-gold" />}
                </button>
              </div>
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-gold/25 bg-[#151518] shadow-luxury">
              <div className="border-b border-white/10 bg-gradient-to-r from-gold/[0.12] to-transparent p-6">
                <div className="flex items-center gap-2 text-gold">
                  <ShoppingBag className="h-4 w-4" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em]">Order summary</span>
                </div>
                <h2 className="mt-2 font-serif text-2xl text-ivory">Buyurtma xulosasi</h2>
                <p className="mt-1 text-xs text-muted">{items.length} xil mahsulot</p>
              </div>

              <div className="p-5 sm:p-6">
                <div className="max-h-64 space-y-4 overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div key={`${item._id}-${idx}`} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium leading-5 text-ivory">
                          {typeof item.name === "object"
                            ? (item.name[lang] || item.name.uz || item.name.en)
                            : item.name}
                        </p>
                        <p className="mt-1 text-[10px] text-muted">
                          {Number(item.quantity)} dona
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-ivory">
                        {(Number(item.price) * Number(item.quantity)).toLocaleString()} so'm
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-5 border-t border-dashed border-white/15" />

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Mahsulotlar</span>
                    <span className="text-ivory">{numericSubtotal.toLocaleString()} so'm</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span className="flex items-center gap-2">
                      <Truck className="h-3.5 w-3.5" />
                      Yetkazib berish
                    </span>
                    <span className="text-ivory">{deliveryFee.toLocaleString()} so'm</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Promokod chegirmasi</span>
                      <span>-{discount.toLocaleString()} so'm</span>
                    </div>
                  )}

                  {cashbackApplied > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Hamyon keshbeki</span>
                      <span>-{cashbackApplied.toLocaleString()} so'm</span>
                    </div>
                  )}

                  <div className="flex justify-between rounded-lg bg-gold/[0.07] px-3 py-2.5 text-gold">
                    <span className="flex items-center gap-2">
                      <Gift className="h-3.5 w-3.5" />
                      Yangi 5% keshbek
                    </span>
                    <span className="font-semibold">+{cashbackEarned.toLocaleString()} so'm</span>
                  </div>
                </div>

                <div className="my-5 border-t border-white/10" />

                <div className="flex items-end justify-between gap-3">
                  <span className="text-xs text-muted">Jami to'lov</span>
                  <div className="text-right">
                    <p className="font-serif text-2xl font-semibold text-gradient-gold">
                      {finalTotal.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-muted">O'zbekiston so'mi</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold mt-7 min-h-14 w-full justify-center gap-3 rounded-xl text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{submitting ? "Buyurtma yuborilmoqda..." : "Buyurtmani tasdiqlash"}</span>
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>

                <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <p className="text-[10px] leading-5 text-muted">
                    Ma'lumotlaringiz xavfsiz saqlanadi. Buyurtma holatini Telegram orqali kuzatishingiz mumkin.
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/25">
                  <span>BUNYERA EXPRESS</span>
                  <span className="h-1 w-1 rounded-full bg-gold/60" />
                  <span>Telegram Live Bot</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-muted">
              <Clock className="h-3.5 w-3.5 text-gold" />
              Buyurtmangiz tez va ehtiyotkor yetkaziladi
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}

