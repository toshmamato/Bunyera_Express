'use client';
import React, { useState, useEffect } from 'react';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://bunyera-express.onrender.com').replace(/\/api\/?$/, '');

const TASHKENT_ZONES = [
  { label: 'Chilonzor (Restoran oldi)', lat: 41.2858, lng: 69.2036 },
  { label: 'Tashkent City / Shayxontohur', lat: 41.3164, lng: 69.2484 },
  { label: 'Mirzo Ulug‘bek / Buyuk Ipak Yo‘li', lat: 41.3265, lng: 69.3282 },
  { label: 'Yunusobod / Mega Planet', lat: 41.3672, lng: 69.2864 },
  { label: 'Sergeli / Yangi Hayot', lat: 41.2225, lng: 69.2163 }
];

export default function BunyeraV2Panel({ subtotal = 65000, items = [] }) {
  const [coords, setCoords] = useState({ lat: 41.2858, lng: 69.2036 });
  const [quote, setQuote] = useState({ distanceKm: 0, deliveryFee: 8000, estimatedMinutes: 15, cashbackEarned: 3250 });
  const [promoCode, setPromoCode] = useState('BUNYERA10');
  const [promoResult, setPromoResult] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('click');
  const [customerName, setCustomerName] = useState('Xondamir');
  const [customerPhone, setCustomerPhone] = useState('+998901234567');
  const [telegramId, setTelegramId] = useState(null);
  const [address, setAddress] = useState('Chilonzor tumani, Toshkent');
  const [activeOrder, setActiveOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [rating, setRating] = useState({ foodRating: 5, courierRating: 5, comment: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      const user = tg.initDataUnsafe?.user;
      if (user) {
        setCustomerName([user.first_name, user.last_name].filter(Boolean).join(' '));
        setTelegramId(String(user.id));
      }
    }
    loadRecentOrders();
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/api/v2/delivery-quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat: coords.lat, lng: coords.lng, subtotal })
    })
      .then((r) => r.json())
      .then((d) => { if (d.deliveryFee !== undefined) setQuote(d); })
      .catch(() => {});
  }, [coords, subtotal]);

  async function loadRecentOrders() {
    try {
      const res = await fetch(`${API_BASE}/api/v2/orders/v2`);
      const list = await res.json();
      if (Array.isArray(list)) setRecentOrders(list.slice(0, 5));
    } catch {}
  }

  async function applyPromo() {
    setMessage('');
    const res = await fetch(`${API_BASE}/api/v2/promos/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoCode, subtotal })
    });
    const data = await res.json();
    setPromoResult(data);
    setMessage(data.valid ? `Promokod qo‘llandi: -${data.discount.toLocaleString()} so‘m` : data.message);
  }

  async function createOrder(e, reorderItems = null) {
    if (e) e.preventDefault();
    const orderItems = reorderItems || (items.length ? items : [{ name: 'Bunyera Burger Combo', price: subtotal, quantity: 1 }]);
    const res = await fetch(`${API_BASE}/api/v2/orders/v2`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: { name: customerName, phone: customerPhone, telegramId, address, coords },
        items: orderItems,
        promoCode: promoResult?.valid ? promoCode : null,
        paymentMethod
      })
    });
    const order = await res.json();
    if (order._id) {
      setActiveOrder(order);
      setMessage(`Buyurtma yaratildi: ${order.orderNumber} (Telegramga yuborildi!)`);
      loadRecentOrders();
    }
  }

  async function updateStatus(nextStatus) {
    if (!activeOrder?._id) return;
    const res = await fetch(`${API_BASE}/api/v2/orders/${activeOrder._id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: nextStatus,
        courierCoords: { lat: coords.lat + 0.002, lng: coords.lng + 0.002 }
      })
    });
    const updated = await res.json();
    if (updated._id) {
      setActiveOrder(updated);
      loadRecentOrders();
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!activeOrder?._id) return;
    const res = await fetch(`${API_BASE}/api/v2/orders/${activeOrder._id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rating)
    });
    const updated = await res.json();
    if (updated._id) {
      setActiveOrder(updated);
      setMessage('Bahoyingiz saqlandi, rahmat!');
    }
  }

  const discount = promoResult?.valid ? promoResult.discount : 0;
  const grandTotal = Math.max(0, subtotal + quote.deliveryFee - discount);
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.02}%2C${coords.lat - 0.015}%2C${coords.lng + 0.02}%2C${coords.lat + 0.015}&layer=mapnik&marker=${coords.lat}%2C${coords.lng}`;

  return (
    <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950 text-white space-y-5 my-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Bunyera Express v2.0 — Jonli Xarita, Promokod & Kuryer</h2>
        {telegramId && <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs">Telegram Mini App: #{telegramId}</span>}
      </div>

      {/* Hudud tanlash va OpenStreetMap ko'rinishi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs text-zinc-400">Yetkazib berish hududini tanlang (masofa narxini avtomatik hisoblaydi):</label>
          <div className="flex flex-wrap gap-2">
            {TASHKENT_ZONES.map((z) => (
              <button
                key={z.label}
                type="button"
                onClick={() => { setCoords({ lat: z.lat, lng: z.lng }); setAddress(z.label); }}
                className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                  address === z.label ? 'bg-amber-500 text-black border-amber-400 font-semibold' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
            <div className="p-3 rounded-xl bg-zinc-900">
              <div>Masofa: <b>{quote.distanceKm} km</b></div>
              <div>Yetkazish: <b>{quote.deliveryFee.toLocaleString()} so‘m</b></div>
              <div>Vaqt: <b>~{quote.estimatedMinutes} daq</b></div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900">
              <div>Keshbek (5%): <b className="text-emerald-400">+{quote.cashbackEarned.toLocaleString()} so‘m</b></div>
              <div>Chegirma: <b className="text-amber-400">-{discount.toLocaleString()} so‘m</b></div>
              <div>Jami: <b>{grandTotal.toLocaleString()} so‘m</b></div>
            </div>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-zinc-800 h-52">
          <iframe title="Bunyera Map" src={mapUrl} className="w-full h-full border-0" />
        </div>
      </div>

      {/* Promokod va To'lov */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div className="flex gap-2">
          <input
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white w-full"
            placeholder="BUNYERA10 yoki BUNYERA20"
          />
          <button type="button" onClick={applyPromo} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium">
            Qo‘llash
          </button>
        </div>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white"
        >
          <option value="click">Click orqali to‘lov</option>
          <option value="payme">Payme orqali to‘lov</option>
          <option value="card_courier">Kuryerga karta (Terminal)</option>
          <option value="cash">Naqd pul</option>
        </select>
      </div>

      {/* Buyurtma formasi */}
      <form onSubmit={createOrder} className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800" placeholder="Ismingiz" />
        <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800" placeholder="+998..." />
        <input value={address} onChange={(e) => setAddress(e.target.value)} className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800" placeholder="Aniq manzil" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold">
          Buyurtma berish ({grandTotal.toLocaleString()} so‘m)
        </button>
      </form>

      {message && <p className="text-sm text-emerald-400 font-medium">{message}</p>}

      {/* Kuryer / Oshxona (KDS) boshqaruvi va Sharh */}
      {activeOrder && (
        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>Buyurtma: <b>{activeOrder.orderNumber}</b> | Status: <span className="text-amber-400 font-semibold">{activeOrder.status}</span></div>
            <div className="flex flex-wrap gap-2">
              {['cooking', 'on_the_way', 'arrived', 'delivered'].map((st) => (
                <button key={st} type="button" onClick={() => updateStatus(st)} className="px-3 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs">
                  {st}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submitReview} className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800">
            <select value={rating.foodRating} onChange={(e) => setRating({ ...rating, foodRating: Number(e.target.value) })} className="px-2 py-1 rounded bg-zinc-800 text-sm">
              {[5,4,3,2,1].map((n) => <option key={n} value={n}>Taom: {n} ★</option>)}
            </select>
            <select value={rating.courierRating} onChange={(e) => setRating({ ...rating, courierRating: Number(e.target.value) })} className="px-2 py-1 rounded bg-zinc-800 text-sm">
              {[5,4,3,2,1].map((n) => <option key={n} value={n}>Kuryer: {n} ★</option>)}
            </select>
            <input value={rating.comment} onChange={(e) => setRating({ ...rating, comment: e.target.value })} placeholder="Xizmat haqida izoh..." className="flex-1 px-3 py-1 rounded bg-zinc-800 text-sm" />
            <button type="submit" className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-sm">Sharh yuborish</button>
          </form>
        </div>
      )}

      {/* Reorder (Avvalgi buyurtmani 1 bosishda takrorlash) */}
      {recentOrders.length > 0 && (
        <div className="pt-2 border-t border-zinc-800 space-y-2">
          <div className="text-xs text-zinc-400">Oxirgi buyurtmalar (1 bosishda takrorlash — Reorder):</div>
          <div className="flex flex-wrap gap-2">
            {recentOrders.map((ord) => (
              <button
                key={ord._id}
                type="button"
                onClick={() => createOrder(null, ord.items)}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs"
              >
                ↻ {ord.orderNumber} ({Number(ord.pricing?.total || ord.totalAmount || 0).toLocaleString()} so‘m)
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

