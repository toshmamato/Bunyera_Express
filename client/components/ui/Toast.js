"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function Toast() {
  const { toast } = useCart();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 border border-gold/40 bg-surface px-5 py-3.5 shadow-luxury"
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-red-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-gold" />
          )}
          <span className="text-xs font-medium tracking-wide text-ivory">
            {toast.message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}