"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Bike,
  Home,
  Clock3,
  RefreshCw,
  Package,
  CreditCard,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

const translations = {
  uz: {
    eyebrow: "BUYURTMA KUZATUVI",
    title: "Buyurtma holati",
    back: "Kabinetga qaytish",
    refresh: "Yangilash",
    loading: "Buyurtma ma'lumotlari yuklanmoqda...",
    errorTitle: "Buyurtmani topib bo'lmadi",
    retry: "Qayta urinish",
    notFound: "Buyurtma topilmadi yoki kuzatuv kodi noto'g'ri.",
    updateError: "Buyurtma holatini yangilab bo'lmadi.",
    confirmed: "Tasdiqlandi",
    preparing: "Tayyorlanmoqda",
    onTheWay: "Yo'lda",
    delivered: "Yetkazildi",
    cancelled: "Bekor qilindi",
    currentStatus: "Joriy holat",
    orderNumber: "Buyurtma raqami",
    created: "Yaratilgan vaqt",
    updated: "Oxirgi yangilanish",
    payment: "To'lov holati",
    paymentMethod: "To'lov usuli",
    paid: "To'langan",
    pending: "Kutilmoqda",
    total: "Jami summa",
    cash: "Naqd pul",
    demo: "Demo to'lov",
    unknown: "Noma'lum",
    trackingInfo: "Ma'lumot",
    trackingDescription: "Buyurtma holati serverdan avtomatik yangilanadi. Kuryer GPS ma'lumoti hozircha mavjud emas.",
    cancelledInfo: "Bu buyurtma bekor qilingan.",
    deliveredInfo: "Buyurtmangiz yetkazilgan deb belgilandi. Xaridingiz uchun rahmat!",
    noGps: "GPS kuzatuvi mavjud emas",
    noEta: "Yetkazish vaqti hali belgilanmagan",
    connection: "Server bilan aloqa vaqtincha uzildi.",
  },
  ru: {
    eyebrow: "ОТСЛЕЖИВАНИЕ ЗАКАЗА",
    title: "Статус заказа",
    back: "Вернуться в кабинет",
    refresh: "Обновить",
    loading: "Загрузка данных заказа...",
    errorTitle: "Не удалось найти заказ",
    retry: "Повторить",
    notFound: "Заказ не найден или указан неверный код.",
    updateError: "Не удалось обновить статус заказа.",
    confirmed: "Подтверждён",
    preparing: "Готовится",
    onTheWay: "В пути",
    delivered: "Доставлен",
    cancelled: "Отменён",
    currentStatus: "Текущий статус",
    orderNumber: "Номер заказа",
    created: "Создан",
    updated: "Последнее обновление",
    payment: "Оплата",
    paymentMethod: "Способ оплаты",
    paid: "Оплачен",
    pending: "Ожидает оплаты",
    total: "Итого",
    cash: "Наличными",
    demo: "Демо-оплата",
    unknown: "Неизвестно",
    trackingInfo: "Информация",
    trackingDescription: "Статус заказа автоматически обновляется с сервера. Данные GPS курьера пока недоступны.",
    cancelledInfo: "Этот заказ отменён.",
    deliveredInfo: "Заказ отмечен как доставленный. Спасибо за покупку!",
    noGps: "GPS-отслеживание недоступно",
    noEta: "Время доставки ещё не определено",
    connection: "Временно потеряна связь с сервером.",
  },
  en: {
    eyebrow: "ORDER TRACKING",
    title: "Order status",
    back: "Back to dashboard",
    refresh: "Refresh",
    loading: "Loading order information...",
    errorTitle: "Unable to find order",
    retry: "Try again",
    notFound: "Order not found or tracking code is invalid.",
    updateError: "Unable to refresh order status.",
    confirmed: "Confirmed",
    preparing: "Preparing",
    onTheWay: "On the way",
    delivered: "Delivered",
    cancelled: "Cancelled",
    currentStatus: "Current status",
    orderNumber: "Order number",
    created: "Created",
    updated: "Last update",
    payment: "Payment status",
    paymentMethod: "Payment method",
    paid: "Paid",
    pending: "Pending",
    total: "Total",
    cash: "Cash",
    demo: "Demo payment",
    unknown: "Unknown",
    trackingInfo: "Information",
    trackingDescription: "Order status updates automatically from the server. Courier GPS information is not available yet.",
    cancelledInfo: "This order has been cancelled.",
    deliveredInfo: "Your order has been marked as delivered. Thank you!",
    noGps: "GPS tracking is unavailable",
    noEta: "Delivery time has not been determined",
    connection: "The server connection was temporarily interrupted.",
  },
};

const stages = [
  { status: "confirmed", icon: CheckCircle2 },
  { status: "preparing", icon: ChefHat },
  { status: "onTheWay", icon: Bike },
  { status: "delivered", icon: Home },
];

function normalizeStatus(status) {
  const value = String(status || "").trim().toLowerCase();

  if (["new", "confirmed", "confirm"].includes(value)) return 0;
  if (["preparing", "preparation", "cooking"].includes(value)) return 1;
  if (["on the way", "on_the_way", "ontheway", "delivering"].includes(value)) return 2;
  if (["delivered", "completed"].includes(value)) return 3;
  if (["cancelled", "canceled"].includes(value)) return -1;

  return 0;
}

function formatDate(value, locale) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatMoney(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
}

export default function TrackOrderPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const { lang } = useLanguage();
  const t = translations[lang] || translations.uz;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async (manual = false) => {
    if (!id) return;

    if (manual) setRefreshing(true);

    try {
      const result = await apiFetch(
        `/v2/orders/track/${encodeURIComponent(id)}`
      );

      setOrder(result?.order || result);
      setError("");
    } catch (err) {
      setError(err.message || t.updateError);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id, t.updateError]);

  useEffect(() => {
    if (!id) return;

    loadOrder();

    const interval = setInterval(() => {
      loadOrder();
    }, 15000);

    return () => clearInterval(interval);
  }, [id, loadOrder]);

  const statusIndex = normalizeStatus(order?.status);
  const isCancelled = statusIndex === -1;
  const isDelivered = statusIndex === 3;

  const statusLabels = [
    t.confirmed,
    t.preparing,
    t.onTheWay,
    t.delivered,
  ];

  const paymentStatus =
    order?.paymentStatus === "paid" ? t.paid : t.pending;

  const paymentMethod =
    order?.paymentMethod === "cash"
      ? t.cash
      : order?.paymentMethod === "demo"
      ? t.demo
      : order?.paymentMethod || t.unknown;

  const total =
    order?.pricing?.total ??
    order?.totalAmount ??
    order?.total;

  const locale =
    lang === "ru" ? "ru-RU" : lang === "en" ? "en-US" : "uz-UZ";

  if (loading) {
    return (
      <section className="container-luxury flex min-h-[65vh] items-center justify-center py-16">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-gold" />
          <p className="mt-5 text-sm text-muted">{t.loading}</p>
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="container-luxury flex min-h-[65vh] items-center justify-center py-16">
        <div className="w-full max-w-md border border-white/10 bg-surface p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-gold" />
          <h1 className="mt-5 font-serif text-2xl text-ivory">
            {t.errorTitle}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {error || t.notFound}
          </p>
          <button
            onClick={() => loadOrder(true)}
            disabled={refreshing}
            className="btn-gold mt-7 w-full"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            {t.retry}
          </button>
          <Link href="/profile" className="mt-5 inline-flex text-sm text-gold hover:underline">
            {t.back}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-luxury py-10 sm:py-16">
      <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            {t.eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-3xl text-ivory sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t.orderNumber}: {order.orderNumber || order.orderCode || id}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => loadOrder(true)}
            disabled={refreshing}
            className="btn-outline-gold px-4 py-2 text-xs"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            {t.refresh}
          </button>
          <Link href="/profile" className="btn-outline-gold px-4 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
            {t.back}
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-3 border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {t.connection}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="border border-gold/25 bg-surface p-6 sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-editorial text-muted">
                {t.currentStatus}
              </p>
              <h2 className="mt-2 font-serif text-2xl text-gold">
                {isCancelled
                  ? t.cancelled
                  : statusLabels[Math.max(0, statusIndex)] || t.unknown}
              </h2>
            </div>
            <Package className="h-8 w-8 text-gold" />
          </div>

          {isCancelled ? (
            <div className="mt-8 border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-200">
              {t.cancelledInfo}
            </div>
          ) : (
            <div className="mt-10">
              <div className="relative grid grid-cols-4 gap-2">
                {stages.map((stage, index) => {
                  const Icon = stage.icon;
                  const completed = index <= statusIndex;
                  const current = index === statusIndex;

                  return (
                    <div key={stage.status} className="relative z-10 flex flex-col items-center text-center">
                      <motion.div
                        initial={false}
                        animate={{
                          scale: current ? 1.08 : 1,
                          borderColor: completed ? "#C9A84C" : "rgba(255,255,255,0.12)",
                        }}
                        className={`flex h-12 w-12 items-center justify-center rounded-full border bg-midnight ${
                          completed ? "text-gold" : "text-muted"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </motion.div>
                      <p className={`mt-3 text-[10px] leading-4 sm:text-xs ${
                        completed ? "text-ivory" : "text-muted"
                      }`}>
                        {t[stage.status]}
                      </p>
                      {current && (
                        <span className="mt-2 h-1 w-5 rounded-full bg-gold" />
                      )}
                    </div>
                  );
                })}

                <div className="absolute left-[12%] right-[12%] top-6 h-px bg-white/10" />
                <motion.div
                  initial={false}
                  animate={{ width: `${(Math.max(0, statusIndex) / 3) * 76}%` }}
                  className="absolute left-[12%] top-6 h-px bg-gold"
                />
              </div>
            </div>
          )}

          <div className="mt-10 border-t border-white/10 pt-6">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <p className="text-sm font-medium text-ivory">
                  {t.trackingInfo}
                </p>
                <p className="mt-2 text-xs leading-6 text-muted">
                  {isCancelled
                    ? t.cancelledInfo
                    : isDelivered
                    ? t.deliveredInfo
                    : t.trackingDescription}
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="border border-white/10 bg-surface p-6">
          <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
            {t.orderNumber}
          </p>
          <p className="mt-2 break-all font-serif text-xl text-ivory">
            {order.orderNumber || order.orderCode || id}
          </p>

          <div className="mt-7 space-y-5 border-t border-white/10 pt-6">
            <div>
              <p className="text-xs text-muted">{t.created}</p>
              <p className="mt-1 text-sm text-ivory">
                {formatDate(order.createdAt, locale)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">{t.updated}</p>
              <p className="mt-1 text-sm text-ivory">
                {formatDate(order.updatedAt || order.createdAt, locale)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">{t.payment}</p>
              <p className="mt-1 text-sm text-ivory">{paymentStatus}</p>
            </div>

            <div>
              <p className="text-xs text-muted">{t.paymentMethod}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-ivory">
                <CreditCard className="h-4 w-4 text-gold" />
                {paymentMethod}
              </p>
            </div>
          </div>

          <div className="mt-7 border-t border-white/10 pt-6">
            <p className="text-xs text-muted">{t.total}</p>
            <p className="mt-2 font-serif text-2xl text-gold">
              {formatMoney(total)}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}