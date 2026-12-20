"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, ShieldCheck, LogOut, LockKeyhole } from "lucide-react";
import { initialMenu } from "@/data/menuData";
import { apiFetch, API_URL } from "@/lib/api";
import AdminKdsPanel from "@/components/tracking/AdminKdsPanel";

export default function AdminPage() {
  const [admin, setAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState(initialMenu);
  const [message, setMessage] = useState("");
  const [newDish, setNewDish] = useState({
    name: "",
    category: "Pizza",
    price: "",
    description: "",
  });

  useEffect(() => {
    try {
      const token = localStorage.getItem("bunyera_token");
      const user = JSON.parse(localStorage.getItem("bunyera_user") || "null");
      setAdmin(Boolean(token && user?.role === "admin"));
    } catch {
      setAdmin(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (!admin) return;

    apiFetch("/orders")
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch((err) => setMessage(err.message));

    apiFetch("/products")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch((err) => setMessage(err.message));
  }, [admin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identity: identity.trim(), password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Kirish amalga oshmadi.");
      }

      if (data.user?.role !== "admin") {
        throw new Error("Bu hisobda admin huquqi mavjud emas.");
      }

      if (!data.token) {
        throw new Error("Server autentifikatsiya tokenini qaytarmadi.");
      }

      localStorage.setItem("bunyera_token", data.token);
      localStorage.setItem("bunyera_user", JSON.stringify(data.user));
      setAdmin(true);
      setPassword("");
    } catch (err) {
      setError(err.message || "Xatolik yuz berdi.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("bunyera_token");
    localStorage.removeItem("bunyera_user");
    setAdmin(false);
    setOrders([]);
    setError("");
  };

  const updateOrderStatus = async (order, status) => {
    try {
      if (!order._id) return;

      const updatedDoc = await apiFetch(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setOrders((prev) =>
        prev.map((item) => item._id === order._id ? updatedDoc : item)
      );
      setMessage(`Order ${order.orderCode} -> ${status}`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleAddDish = async (e) => {
    e.preventDefault();

    try {
      const created = await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          name: newDish.name,
          category: newDish.category,
          price: Number(newDish.price),
          description: newDish.description,
          image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80",
        }),
      });

      setProducts((prev) => [created, ...prev]);
      setNewDish({
        name: "",
        category: "Pizza",
        price: "",
        description: "",
      });
      setMessage(`Added "${created.name}" to MongoDB`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const removeDish = async (id) => {
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((item) => item._id !== id));
      setMessage("Dish removed from MongoDB");
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (checking) {
    return (
      <section className="container-luxury flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gold">Tekshirilmoqda...</p>
      </section>
    );
  }

  if (!admin) {
    return (
      <section className="container-luxury flex min-h-[75vh] items-center justify-center py-16">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md border border-gold/25 bg-surface p-8 shadow-2xl"
        >
          <div className="mb-6 flex h-14 w-14 items-center justify-center border border-gold/30 bg-gold/10 text-gold">
            <ShieldCheck size={28} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">
            BUNYERA EXPRESS
          </p>
          <h1 className="mt-3 font-serif text-3xl text-ivory">
            Admin Panel
          </h1>
          <p className="mt-2 text-sm text-muted">
            Davom etish uchun admin hisobingizga kiring.
          </p>

          <label className="mb-2 mt-8 block text-xs font-semibold text-ivory">
            Email
          </label>
          <input
            type="email"
            required
            autoComplete="username"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            placeholder="admin@example.com"
            className="w-full border border-white/15 bg-midnight px-4 py-3 text-sm text-ivory outline-none focus:border-gold"
          />

          <label className="mb-2 mt-5 block text-xs font-semibold text-ivory">
            Parol
          </label>
          <div className="relative">
            <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin paroli"
              className="w-full border border-white/15 bg-midnight py-3 pl-11 pr-4 text-sm text-ivory outline-none focus:border-gold"
            />
          </div>

          {error && (
            <p className="mt-4 border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-gold mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Tekshirilmoqda..." : "Admin sifatida kirish"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="container-luxury py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
            Management Console
          </p>
          <h1 className="mt-2 font-serif text-4xl text-ivory">Admin Panel</h1>
          {message && (
            <p className="mt-3 text-xs font-medium text-gold">{message}</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="btn-outline-gold text-xs"
        >
          <LogOut className="h-4 w-4" />
          Chiqish
        </button>
      </div>

      <div className="mt-8">
        <AdminKdsPanel />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div className="border border-white/10 bg-surface p-6">
          <h2 className="font-serif text-2xl text-ivory">
            Live Orders ({orders.length})
          </h2>

          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-muted">No orders placed yet.</p>
            ) : (
              orders.map((order) => (
                <div
                  key={order._id || order.orderCode}
                  className="border border-white/10 bg-midnight p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-ivory">
                      {order.orderCode}
                    </span>
                    <span className="text-sm text-gold">
                      ${Number(order.total || 0).toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-muted">
                    {order.customer?.name} · {order.customer?.phone}
                  </p>

                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order, e.target.value)}
                    className="mt-3 w-full border border-white/15 bg-surface px-3 py-2 text-xs text-ivory outline-none"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Preparing">Preparing</option>
                    <option value="On the Way">On the Way</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border border-white/10 bg-surface p-6">
          <h2 className="font-serif text-2xl text-ivory">Add New Dish</h2>

          <form onSubmit={handleAddDish} className="mt-6 space-y-4">
            <input
              required
              placeholder="Dish Name"
              value={newDish.name}
              onChange={(e) =>
                setNewDish({ ...newDish, name: e.target.value })
              }
              className="w-full border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
            />

            <div className="grid grid-cols-2 gap-4">
              <select
                value={newDish.category}
                onChange={(e) =>
                  setNewDish({ ...newDish, category: e.target.value })
                }
                className="border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none"
              >
                <option value="Pizza">Pizza</option>
                <option value="Burgers">Burgers</option>
                <option value="Sushi">Sushi</option>
                <option value="Pasta">Pasta</option>
                <option value="Salads">Salads</option>
                <option value="Desserts">Desserts</option>
              </select>

              <input
                required
                type="number"
                min="0"
                placeholder="Price ($)"
                value={newDish.price}
                onChange={(e) =>
                  setNewDish({ ...newDish, price: e.target.value })
                }
                className="border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Description"
              value={newDish.description}
              onChange={(e) =>
                setNewDish({ ...newDish, description: e.target.value })
              }
              className="w-full border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
            />

            <button type="submit" className="btn-gold w-full">
              <Plus className="h-4 w-4" />
              <span>Add Dish to Menu</span>
            </button>
          </form>

          <div className="mt-8 space-y-2 border-t border-white/10 pt-6">
            {products.map((product) => (
              <div
                key={product._id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-ivory">{product.name}</span>
                {product._id && (
                  <button
                    type="button"
                    onClick={() => removeDish(product._id)}
                    className="text-muted hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
