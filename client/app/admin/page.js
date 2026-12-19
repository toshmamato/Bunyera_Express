"use client";
import AdminKdsPanel from '@/components/tracking/AdminKdsPanel';

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { initialMenu } from "@/data/menuData";
import { apiFetch } from "@/lib/api";

export default function AdminPage() {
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
    apiFetch("/orders")
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .catch(() => {});

    apiFetch("/products")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch(() => {});
  }, []);

  const updateOrderStatus = async (order, status) => {
    try {
      if (order._id) {
        const updatedDoc = await apiFetch(`/orders/${order._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
        setOrders((prev) =>
          prev.map((o) => (o._id === order._id ? updatedDoc : o))
        );
        setMessage(`Order ${order.orderCode} -> ${status}`);
      }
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
          image:
            "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80",
        }),
      });
      setProducts((prev) => [created, ...prev]);
      setNewDish({ name: "", category: "Pizza", price: "", description: "" });
      setMessage(`Added "${created.name}" to MongoDB`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const removeDish = async (id) => {
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setMessage("Dish removed from MongoDB");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <section className="container-luxury py-16">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-semibold uppercase tracking-editorial text-gold">
          Management Console
        </p>
        <h1 className="mt-2 font-serif text-4xl text-ivory">Admin Panel</h1>
        {message && (
          <p className="mt-3 text-xs font-medium text-gold">{message}</p>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div className="border border-white/10 bg-surface p-6">
          <h2 className="font-serif text-2xl text-ivory">Live Orders ({orders.length})</h2>
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-muted">No orders placed yet.</p>
            ) : (
              orders.map((order) => (
                <div key={order._id || order.orderCode} className="border border-white/10 bg-midnight p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-ivory">{order.orderCode}</span>
                    <span className="text-sm text-gold">${Number(order.total || 0).toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {order.customer?.name} вЂў {order.customer?.phone}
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
              onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              className="w-full border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
            />
            <div className="grid grid-cols-2 gap-4">
              <select
                value={newDish.category}
                onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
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
                placeholder="Price ($)"
                value={newDish.price}
                onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                className="border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Description"
              value={newDish.description}
              onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
              className="w-full border border-white/15 bg-midnight px-4 py-2.5 text-sm text-ivory outline-none focus:border-gold"
            />
            <button type="submit" className="btn-gold w-full">
              <Plus className="h-4 w-4" />
              <span>Add Dish to Menu</span>
            </button>
          </form>

          <div className="mt-8 space-y-2 border-t border-white/10 pt-6">
            {products.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-sm">
                <span className="text-ivory">{p.name}</span>
                <button
                  onClick={() => removeDish(p._id)}
                  className="text-muted hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

