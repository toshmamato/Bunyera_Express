"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, Clock, Volume2 } from "lucide-react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://bunyera-express.onrender.com").replace(/\/api\/?$/, "");

function playKitchenBell() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.15 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.15);
      osc.stop(ctx.currentTime + idx * 0.15 + 0.42);
    });
  } catch {}
}

export default function AdminKdsPanel() {
  const [orders, setOrders] = useState([]);
  const [nowTs, setNowTs] = useState(Date.now());
  const prevCountRef = useRef(0);

  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v3/courier/orders`);
      const data = await res.json();
      if (Array.isArray(data)) {
        if (prevCountRef.current > 0 && data.length > prevCountRef.current) {
          playKitchenBell();
        }
        prevCountRef.current = data.length;
        setOrders(data);
      }
    } catch {}
  };

  useEffect(() => {
    loadOrders();
    const poll = setInterval(loadOrders, 4000);
    const clock = setInterval(() => setNowTs(Date.now()), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
    };
  }, []);

  const changeStatus = async (id, status) => {
    await fetch(`${API_BASE}/api/v3/courier/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadOrders();
  };

  return (
    <div className="mt-10 border border-gold/30 bg-surface p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <BellRing className="h-5 w-5 text-gold animate-bounce" />
          <h2 className="font-serif text-2xl text-ivory">Oshxona KDS Jonli Monitori (15-daq Taymer)</h2>
        </div>
        <button onClick={playKitchenBell} className="btn-outline-gold px-4 py-2 text-xs">
          <Volume2 className="h-4 w-4" /> Ovozli signalni tekshirish
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {orders.map((ord) => {
          const createdMs = ord.createdAt ? new Date(ord.createdAt).getTime() : nowTs;
          const elapsedSec = Math.max(0, Math.floor((nowTs - createdMs) / 1000));
          const leftSec = Math.max(0, 15 * 60 - elapsedSec);
          const mins = String(Math.floor(leftSec / 60)).padStart(2, "0");
          const secs = String(leftSec % 60).padStart(2, "0");

          return (
            <div key={ord._id} className="border border-white/15 bg-midnight p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-serif text-lg text-gold">{ord.orderNumber}</span>
                <span className="flex items-center gap-1 text-xs font-mono text-emerald-400">
                  <Clock className="h-3.5 w-3.5" /> {mins}:{secs}
                </span>
              </div>

              <div className="text-xs text-muted space-y-1">
                {(ord.items || []).map((it, idx) => (
                  <p key={idx} className="text-ivory">• {it.name} × {it.quantity}</p>
                ))}
                <p className="pt-1">Mijoz: {ord.customer?.name} ({ord.customer?.phone})</p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {["cooking", "on_the_way", "delivered"].map((st) => (
                  <button
                    key={st}
                    onClick={() => changeStatus(ord._id, st)}
                    className={`px-3 py-1.5 text-[11px] uppercase border transition-colors ${
                      ord.status === st
                        ? "border-gold bg-gold text-midnight font-semibold"
                        : "border-white/15 text-muted hover:border-gold"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
