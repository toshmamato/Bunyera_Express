"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Ro‘yxatdan o‘tib bo‘lmadi");
      localStorage.setItem("bunyera_token", data.token);
      localStorage.setItem("bunyera_user", JSON.stringify(data.user));
      router.push("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-[#080d16] text-white flex items-center justify-center px-5 py-12">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111a27] p-8 shadow-2xl">
      <p className="text-amber-400 text-xs tracking-[.35em] mb-3">BUNYERA EXPRESS</p>
      <h1 className="text-3xl font-bold mb-2">Hisob yaratish</h1>
      <p className="text-white/50 mb-7">Buyurtmalaringizni bir joyda boshqaring.</p>
      <div className="space-y-4">
        <input required name="name" value={form.name} onChange={change} placeholder="Ism familiya" className="w-full rounded-xl bg-black/30 border border-white/10 p-4" />
        <input required name="phone" value={form.phone} onChange={change} placeholder="+998901234567" className="w-full rounded-xl bg-black/30 border border-white/10 p-4" />
        <input type="email" name="email" value={form.email} onChange={change} placeholder="Email (ixtiyoriy)" className="w-full rounded-xl bg-black/30 border border-white/10 p-4" />
        <input required minLength={6} type="password" name="password" value={form.password} onChange={change} placeholder="Parol (kamida 6 belgi)" className="w-full rounded-xl bg-black/30 border border-white/10 p-4" />
      </div>
      {error && <p className="text-red-400 text-sm my-4">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-amber-500 text-black font-bold p-4 mt-6 disabled:opacity-50">{busy ? "Yaratilmoqda..." : "Ro‘yxatdan o‘tish"}</button>
      <p className="text-center text-white/60 mt-6 text-sm">Hisobingiz bormi? <Link className="text-amber-400" href="/login">Kirish</Link></p>
    </form>
  </main>;
}
