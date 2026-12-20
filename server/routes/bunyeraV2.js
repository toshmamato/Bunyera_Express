import express from "express";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import PromoCode from "../models/PromoCode.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  RESTAURANT_COORDS,
  calculateDistanceKm,
  calculateDeliveryFee
} from "../utils/deliveryCalculator.js";
import { sendTelegramNotification } from "../utils/telegramNotify.js";

const router = express.Router();

const UPSELLS = {
  "upsell-cola": { name: "Coca-Cola 0.5L (Muzdek)", price: 12000 },
  "upsell-ayron": { name: "Uy Ayroni (Rayhonli)", price: 14000 },
  "upsell-baklava": { name: "Pistachio Baklava", price: 34000 }
};

router.post("/delivery-quote", (req, res) => {
  const lat = Number(req.body.lat);
  const lng = Number(req.body.lng);
  const subtotal = Math.max(0, Number(req.body.subtotal) || 0);

  if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
      lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ error: "Koordinatalar noto'g'ri." });
  }

  const distanceKm = calculateDistanceKm(lat, lng);
  res.json({
    restaurantCoords: RESTAURANT_COORDS,
    distanceKm,
    deliveryFee: calculateDeliveryFee(distanceKm),
    estimatedMinutes: Math.max(15, Math.round(12 + distanceKm * 4)),
    cashbackEarned: Math.round(subtotal * 0.05)
  });
});

router.post("/promos/validate", async (req, res) => {
  try {
    const code = String(req.body.code || "").trim().toUpperCase();
    const subtotal = Number(req.body.subtotal);

    if (!code || !Number.isFinite(subtotal) || subtotal < 0) {
      return res.status(400).json({ valid: false, message: "Promokod yoki summa noto'g'ri." });
    }

    const promo = await PromoCode.findOne({ code, isActive: true });
    if (!promo) {
      return res.status(404).json({ valid: false, message: "Promokod topilmadi yoki faol emas." });
    }
    if (promo.usedCount >= promo.usageLimit) {
      return res.status(400).json({ valid: false, message: "Promokod limiti tugagan." });
    }
    if (subtotal < promo.minOrderAmount) {
      return res.status(400).json({
        valid: false,
        message: `Minimal buyurtma: ${promo.minOrderAmount.toLocaleString()} so'm.`
      });
    }

    const discount = Math.min(
      Math.round(subtotal * promo.discountPercent / 100),
      promo.maxDiscount
    );

    res.json({ valid: true, code: promo.code, discountPercent: promo.discountPercent, discount });
  } catch (error) {
    res.status(500).json({ message: "Promokodni tekshirishda xatolik." });
  }
});

router.post("/promos/seed", protect, adminOnly, async (req, res) => {
  try {
    const defaults = [
      { code: "BUNYERA10", discountPercent: 10, maxDiscount: 30000, minOrderAmount: 25000, usageLimit: 500 },
      { code: "BUNYERA20", discountPercent: 20, maxDiscount: 60000, minOrderAmount: 60000, usageLimit: 200 }
    ];

    for (const promo of defaults) {
      await PromoCode.findOneAndUpdate(
        { code: promo.code },
        { $setOnInsert: promo },
        { upsert: true, new: true }
      );
    }

    res.json({ ok: true, message: "Promokodlar tayyor." });
  } catch (error) {
    res.status(500).json({ message: "Promokodlarni yaratib bo'lmadi." });
  }
});

router.get("/orders/track/:code", async (req, res) => {
  try {
    const code = String(req.params.code || "");
    const order = await Order.findOne({
      $or: [{ orderNumber: code }, { orderCode: code }, { orderNumber: `#${code}` }]
    });

    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });

    res.json({
      orderNumber: order.orderNumber,
      orderCode: order.orderCode,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      customer: order.customer,
      items: order.items,
      pricing: order.pricing,
      totalAmount: order.totalAmount
    });
  } catch (error) {
    res.status(500).json({ message: "Buyurtmani topishda xatolik." });
  }
});

router.get("/orders/v2", protect, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Buyurtmalarni olishda xatolik." });
  }
});

router.post("/orders/v2", protect, async (req, res) => {
  try {
    const { customer, items, promoCode } = req.body;

    if (!customer?.name || !customer?.phone || !customer?.address ||
        !Array.isArray(items) || !items.length || items.length > 30) {
      return res.status(400).json({ message: "Mijoz ma'lumotlari va savatni tekshiring." });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return res.status(400).json({ message: "Mahsulot miqdori noto'g'ri." });
      }

      const id = String(item.productId || item._id || "");

      if (UPSELLS[id]) {
        const product = UPSELLS[id];
        subtotal += product.price * quantity;
        verifiedItems.push({
          name: product.name,
          price: product.price,
          quantity
        });
        continue;
      }

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Savatdagi mahsulot topilmadi." });
      }

      const product = await Product.findById(id);
      if (!product || product.isAvailable === false) {
        return res.status(400).json({ message: "Mahsulot mavjud emas." });
      }

      const price = Number(product.price);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ message: "Mahsulot narxi noto'g'ri." });
      }

      subtotal += price * quantity;
      verifiedItems.push({
        product: product._id,
        productId: product._id,
        name: product.name,
        price,
        quantity
      });
    }

    const lat = Number(customer.coords?.lat ?? RESTAURANT_COORDS.lat);
    const lng = Number(customer.coords?.lng ?? RESTAURANT_COORDS.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: "Manzil koordinatalari noto'g'ri." });
    }

    const distanceKm = calculateDistanceKm(lat, lng);
    const deliveryFee = calculateDeliveryFee(distanceKm);

    let discount = 0;
    let appliedCode = null;
    let promo = null;

    if (promoCode) {
      promo = await PromoCode.findOne({
        code: String(promoCode).trim().toUpperCase(),
        isActive: true
      });

      if (!promo || promo.usedCount >= promo.usageLimit || subtotal < promo.minOrderAmount) {
        return res.status(400).json({ message: "Promokod yaroqsiz yoki shartlari bajarilmagan." });
      }

      discount = Math.min(
        Math.round(subtotal * promo.discountPercent / 100),
        promo.maxDiscount
      );
      appliedCode = promo.code;
    }

    const cashbackEarned = Math.round(subtotal * 0.05);
    const total = Math.max(0, subtotal + deliveryFee - discount);
    const orderNumber = `BE-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

    const method = req.body.paymentMethod === "cash" ? "cash" : "demo";

    const order = await Order.create({
      orderNumber,
      orderCode: orderNumber,
      user: req.user._id,
      customer: {
        name: String(customer.name).trim().slice(0, 100),
        phone: String(customer.phone).trim().slice(0, 30),
        address: String(customer.address).trim().slice(0, 300),
        coords: { lat, lng }
      },
      items: verifiedItems,
      totalAmount: total,
      subtotal,
      deliveryFee,
      total,
      pricing: { subtotal, distanceKm, deliveryFee, discount, cashbackEarned, total },
      promoCodeUsed: appliedCode,
      paymentMethod: method,
      paymentStatus: "pending",
      status: "Confirmed",
      courierCoords: { ...RESTAURANT_COORDS },
      scheduledTime: String(req.body.scheduledTime || "").slice(0, 80),
      deliveryNotes: String(req.body.deliveryNotes || "").slice(0, 300)
    });

    if (promo) {
      await PromoCode.updateOne(
        { _id: promo._id, usedCount: promo.usedCount },
        { $inc: { usedCount: 1 } }
      );
    }

    Promise.resolve(sendTelegramNotification(
      `рџЌ” <b>Yangi Bunyera Express buyurtma: ${order.orderNumber}</b>\n` +
      `рџ‘¤ ${order.customer.name} (${order.customer.phone})\n` +
      `рџ“Ќ ${order.customer.address}\n` +
      `рџ’і ${order.paymentMethod.toUpperCase()}\n` +
      `рџ’° ${total.toLocaleString()} so'm`
    )).catch(error => console.error("Telegram:", error.message));

    res.status(201).json(order);
  } catch (error) {
    console.error("V2 order error:", error);
    res.status(500).json({ message: "Buyurtma yaratilmadi. Qayta urinib ko'ring." });
  }
});

router.patch("/orders/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const allowed = ["new", "Confirmed", "Preparing", "On the way", "Delivered", "Cancelled"];
    const { status, courierCoords } = req.body;

    if (status && !allowed.includes(status)) {
      return res.status(400).json({ message: "Buyurtma statusi noto'g'ri." });
    }

    const update = {};
    if (status) update.status = status;

    if (courierCoords) {
      const lat = Number(courierCoords.lat);
      const lng = Number(courierCoords.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
          lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ message: "Kuryer koordinatasi noto'g'ri." });
      }
      update.courierCoords = { lat, lng };
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id, update, { new: true, runValidators: true }
    );

    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });

    if (status) {
      Promise.resolve(sendTelegramNotification(
        `рџљљ <b>${order.orderNumber}</b> holati: <b>${status.toUpperCase()}</b>`
      )).catch(error => console.error("Telegram:", error.message));
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Statusni yangilab bo'lmadi." });
  }
});

router.post("/orders/:id/review", protect, async (req, res) => {
  try {
    const { foodRating, courierRating, comment } = req.body;

    if (![foodRating, courierRating].every(value =>
      Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 5
    )) {
      return res.status(400).json({ message: "Reyting 1 dan 5 gacha bo'lishi kerak." });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });

    order.review = {
      foodRating: Number(foodRating),
      courierRating: Number(courierRating),
      comment: String(comment || "").slice(0, 1000)
    };

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Sharhni saqlab bo'lmadi." });
  }
});

export default router;
