"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Star, Clock, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

const modalLabels = {
  uz: {
    prepTime: "Tayyorlanish vaqti",
    rating: "Reyting",
    quantity: "Miqdor",
    addToCart: "Savatga qo'shish",
    ingredientsTitle: "Taom haqida",
  },
  ru: {
    prepTime: "Время приготовления",
    rating: "Рейтинг",
    quantity: "Количество",
    addToCart: "Добавить в корзину",
    ingredientsTitle: "О блюде",
  },
  en: {
    prepTime: "Preparation Time",
    rating: "Rating",
    quantity: "Quantity",
    addToCart: "Add to Cart",
    ingredientsTitle: "About this dish",
  },
};

export default function ProductModal({ product, onClose }) {
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { lang } = useLanguage();
  const text = modalLabels[lang] || modalLabels.en;

  useEffect(() => {
    setQty(1);
  }, [product]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (product) {
      window.addEventListener("keydown", handleKey);
    }
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product, qty);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl overflow-hidden border border-gold/30 bg-surface shadow-luxury md:grid-cols-2"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center border border-white/15 bg-midnight/85 text-ivory transition-colors hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-64 md:h-full">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 border border-gold/40 bg-midnight/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-editorial text-gold">
                {product.category}
              </span>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1 text-ivory">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                    {product.rating}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-gold" />
                    {product.prepTime}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl text-ivory sm:text-3xl">
                  {product.name}
                </h2>

                <p className="mt-2 font-serif text-2xl text-gold">
                  ${product.price.toFixed(2)}
                </p>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-editorial text-gold">
                    {text.ingredientsTitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-editorial text-muted">
                    {text.quantity}
                  </span>
                  <div className="flex items-center border border-white/15 bg-midnight">
                    <button
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      className="p-2.5 text-ivory transition-colors hover:text-gold"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium text-ivory">
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty((prev) => prev + 1)}
                      className="p-2.5 text-ivory transition-colors hover:text-gold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <button onClick={handleAdd} className="btn-gold w-full">
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {text.addToCart} • ${(product.price * qty).toFixed(2)}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}