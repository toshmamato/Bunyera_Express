"use client";

import { useEffect, useState } from "react";
import { Bike, CheckCircle2, Navigation, Phone, PackageCheck } from "lucide-react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://bunyera-express.onrender.com").replace(/\/api\/?$/, "");

export default function CourierMiniAppPage() {
  const [orders, setOrders] = useState([]);
  const [gpsStatus, setGpsStatus] = useState("Toshkent • GPS tayyor");

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v3/courier/orders`);
      const data = await res.json();
      if (Array.isArray(data)) setOrders(data);
    } catch {}
  };

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, []);

  const updateOrder = async (id, status) => {
    const randomCoords = {
      lat: 41.2995 + (Math.random() - 0.5) * 0.02,
      lng: 69.2401 + (Math.random() - 0.5) * 0.02,
    };
    setGpsStatus(`GPS yuborildi: ${randomCoords.lat.toFixed(4)}, ${randomCoords.lng.toFixed(4)}`);
    await fetch(`${API_BASE}/api/v3/courier/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, courierCoords: randomCoords }),
    });
    loadOrders();
  };

  return (
    <section className="container-luxury py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-editorial text-gold">Bunyera Courier App</p>
          <h1 className="mt-2 font-serif text-3xl text-ivory">Kuryer boshqaruv paneli</h1>
        </div>
        <div className="flex items-center gap-2 border border-gold/40 bg-gold/10 px-4 py-2 text-xs text-gold">
          <Navigation className="h-4 w-4 animate-pulse" />
          <span>{gpsStatus}</span>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {orders.map((ord) => (
          <div key={ord._id} className="border border-white/15 bg-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xl text-gold">{ord.orderNumber}</span>
              <span className="border border-gold/40 bg-midnight px-3 py-1 text-[11px] uppercase text-ivory">
                {ord.status}
              </span>
            </div>

            <div className="text-xs text-muted space-y-1">
              <p className="text-ivory font-medium">{ord.customer?.name} • {ord.customer?.phone}</p>
              <p>Manzil: {ord.customer?.address}</p>
              <p>Jami: <span className="text-gold">{Number(ord.pricing?.total || 0).toLocaleString()} so‘m</span></p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => updateOrder(ord._id, "on_the_way")}
                className="btn-outline-gold px-3 py-2 text-xs"
              >
                <Bike className="h-3.5 w-3.5" /> Buyurtmani oldim (Yo‘ldaman)
              </button>
              <button
                onClick={() => updateOrder(ord._id, "delivered")}
                className="btn-gold px-3 py-2 text-xs"
              >
                <PackageCheck className="h-3.5 w-3.5" /> Topshirdim
              </button>
              <a href={`tel:${ord.customer?.phone || "+998901234567"}`} className="btn-outline-gold px-3 py-2 text-xs">
                <Phone className="h-3.5 w-3.5" /> Qo‘ng‘iroq
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
