"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState("");
  const [title, setTitle] = useState("Uy");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [me, list] = await Promise.all([apiFetch("/auth/me"), apiFetch("/orders")]);
      setUser(me.user);
      setOrders(Array.isArray(list) ? list : []);
      localStorage.setItem("bunyera_user", JSON.stringify(me.user));
    } catch {
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addAddress(e) {
    e.preventDefault();
    try {
      const data = await apiFetch("/auth/addresses", {
        method: "POST",
        body: JSON.stringify({ title, address })
      });
      setUser(data.user);
      setAddress("");
      setMessage("Manzil saqlandi.");
    } catch (err) { setMessage(err.message); }
  }

  async function removeAddress(id) {
    try {
      const data = await apiFetch(`/auth/addresses/${id}`, { method: "DELETE" });
      setUser(data.user);
    } catch (err) { setMessage(err.message); }
  }

  function logout() {
    localStorage.removeItem("bunyera_token");
    localStorage.removeItem("bunyera_user");
    router.replace("/login");
  }

  if (loading) return <main className="min-h-screen bg-[#080d16] text-white p-10">Yuklanmoqda...</main>;
  if (!user) return null;

  return <main className="min-h-screen bg-[#080d16] text-white px-4 py-10">
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div><p className="text-amber-400 tracking-widest text-xs">BUNYERA EXPRESS</p><h1 className="text-3xl font-bold mt-2">Mening profilim</h1></div>
        <button onClick={logout} className="border border-white/15 rounded-xl px-4 py-2">Chiqish</button>
      </div>
      <section className="rounded-3xl bg-[#121d2b] border border-white/10 p-6 mb-6">
        <h2 className="text-xl font-semibold">{user.name}</h2>
        <p className="text-white/60 mt-1">{user.phone} {user.email ? `· ${user.email}` : ""}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
          <div className="rounded-2xl bg-black/20 p-4"><p className="text-white/50 text-sm">Hamyon</p><p className="text-2xl text-amber-400 font-bold">{Number(user.walletBalance || 0).toLocaleString()} </p><p className="text-xs text-white/40">demo balans</p></div>
          <div className="rounded-2xl bg-black/20 p-4"><p className="text-white/50 text-sm">Loyalty points</p><p className="text-2xl font-bold">{user.loyaltyPoints || 0}</p></div>
          <div className="rounded-2xl bg-black/20 p-4 col-span-2 md:col-span-1"><p className="text-white/50 text-sm">Daraja</p><p className="text-2xl font-bold">{user.membershipLevel || "Bronze"}</p></div>
        </div>
      </section>
      <section className="rounded-3xl bg-[#121d2b] border border-white/10 p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Yetkazib berish manzillari</h2>
        <form onSubmit={addAddress} className="flex flex-col md:flex-row gap-3">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nomi" className="rounded-xl bg-black/30 border border-white/10 p-3 md:w-32" />
          <input required value={address} onChange={e => setAddress(e.target.value)} placeholder="To‘liq manzil" className="flex-1 rounded-xl bg-black/30 border border-white/10 p-3" />
          <button className="rounded-xl bg-amber-500 text-black font-bold px-6 py-3">Saqlash</button>
        </form>
        {message && <p className="text-amber-300 text-sm mt-3">{message}</p>}
        <div className="space-y-2 mt-4">
          {(user.addresses || []).map(item => <div key={item._id} className="flex justify-between gap-3 rounded-xl bg-black/20 p-3"><div><b>{item.title}</b><p className="text-white/60 text-sm">{item.address}</p></div><button onClick={() => removeAddress(item._id)} className="text-red-300 text-sm">O‘chirish</button></div>)}
        </div>
      </section>
      <section className="rounded-3xl bg-[#121d2b] border border-white/10 p-6">
        <h2 className="text-xl font-semibold mb-4">Buyurtmalar tarixi</h2>
        {orders.length === 0 ? <p className="text-white/50">Hozircha buyurtmalar yo‘q.</p> : <div className="space-y-3">
          {orders.map(order => <div key={order._id} className="flex flex-wrap justify-between gap-3 rounded-xl bg-black/20 p-4">
            <div><b>{order.orderCode || order.orderNumber || order._id}</b><p className="text-white/50 text-sm">{order.status} · {new Date(order.createdAt).toLocaleString()}</p></div>
            <div className="text-right"><b>{Number(order.total || order.totalAmount || 0).toLocaleString()}</b><p className="text-xs text-white/50">{order.paymentStatus || "pending"}</p><Link className="text-amber-400 text-sm" href={`/receipt/${order._id}`}>Chekni ko‘rish</Link></div>
          </div>)}
        </div>}
      </section>
    </div>
  </main>;
}
