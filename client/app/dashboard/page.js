"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, Package, MapPin, Shield } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function DashboardPage() {
  const [user, setUser] = useState({
    name: "Bunyera Guest",
    email: "guest@bunyera.com",
    loyaltyPoints: 1450,
    membershipLevel: "Gold",
  });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("bunyera_user");
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch {}

    apiFetch("/auth/me")
      .then((res) => {
        if (res?.user) setUser(res.user);
      })
      .catch(() => {});

    apiFetch("/orders")
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => {
        try {
          const savedOrders = localStorage.getItem("bunyera_orders");
          if (savedOrders) setOrders(JSON.parse(savedOrders));
        } catch {}
      });
  }, []);

  return (
    <section className="container-luxury py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
            Member Dashboard
          </p>
          <h1 className="mt-2 font-serif text-4xl text-ivory">{user.name}</h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </div>
        <Link href="/admin" className="btn-outline-gold">
          <Shield className="h-4 w-4" />
          <span>Admin Panel</span>
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="border border-gold/30 bg-surface p-6">
          <Crown className="h-6 w-6 text-gold" />
          <p className="mt-4 text-xs uppercase tracking-editorial text-muted">
            BUNYERA CLUB Tier
          </p>
          <p className="mt-1 font-serif text-3xl text-gold">
            {user.membershipLevel}
          </p>
        </div>
        <div className="border border-white/10 bg-surface p-6">
          <Package className="h-6 w-6 text-gold" />
          <p className="mt-4 text-xs uppercase tracking-editorial text-muted">
            Loyalty Points
          </p>
          <p className="mt-1 font-serif text-3xl text-ivory">
            {user.loyaltyPoints} pts
          </p>
        </div>
        <div className="border border-white/10 bg-surface p-6">
          <MapPin className="h-6 w-6 text-gold" />
          <p className="mt-4 text-xs uppercase tracking-editorial text-muted">
            Total Orders
          </p>
          <p className="mt-1 font-serif text-3xl text-ivory">{orders.length}</p>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="font-serif text-2xl text-ivory">Recent Orders</h2>
        {orders.length === 0 ? (
          <div className="mt-6 border border-white/10 bg-surface p-8 text-center text-sm text-muted">
            No orders yet.{" "}
            <Link href="/menu" className="text-gold underline">
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => {
              const code = order.orderCode || order.id;
              return (
                <div
                  key={order._id || code}
                  className="flex flex-col justify-between gap-4 border border-white/10 bg-surface p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-serif text-lg text-ivory">{code}</p>
                    <p className="mt-1 text-xs text-muted">
                      {order.items?.length || 0} items • ${Number(order.total || 0).toFixed(2)} •{" "}
                      <span className="text-gold">{order.status}</span>
                    </p>
                  </div>
                  <Link href={`/track/${code}`} className="btn-outline-gold py-2 px-5">
                    Track Order
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}