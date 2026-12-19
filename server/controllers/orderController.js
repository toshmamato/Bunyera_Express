import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { sendOrderToTelegram } from "../utils/telegramNotify.js";

export const createOrder = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod = "cash" } = req.body;
    if (!customer?.name || !customer?.phone || !customer?.address ||
        !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Mijoz ma’lumotlari va savat kerak." });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const quantity = Math.min(50, Math.max(1, Number(item.quantity) || 1));
      let product = null;

      const productId = item.productId || item._id || item.product;
      if (productId && /^[a-f\d]{24}$/i.test(String(productId))) {
        product = await Product.findById(productId);
        if (!product || product.isAvailable === false) {
          return res.status(400).json({ message: "Mahsulot mavjud emas yoki sotuvda yo‘q." });
        }
      }

      if (product) {
        const price = Number(product.price);
        if (!Number.isFinite(price) || price < 0) {
          return res.status(400).json({ message: "Mahsulot narxi noto‘g‘ri." });
        }
        subtotal += price * quantity;
        verifiedItems.push({
          product: product._id,
          productId: product._id,
          name: product.name,
          price,
          quantity,
          image: product.image
        });
      } else {
        const price = Number(item.price);
        if (!item.name || !Number.isFinite(price) || price < 0) {
          return res.status(400).json({ message: "Savatdagi mahsulot ma’lumoti noto‘g‘ri." });
        }
        subtotal += price * quantity;
        verifiedItems.push({
          name: item.name,
          price,
          quantity,
          image: item.image || ""
        });
      }
    }

    const deliveryFee = subtotal >= 50 ? 0 : 5;
    const total = subtotal + deliveryFee;
    const orderCode = "BNY-" + Date.now().toString().slice(-8);

    const order = await Order.create({
      orderCode,
      user: req.user._id,
      customer: {
        name: String(customer.name).slice(0, 100),
        phone: String(customer.phone).slice(0, 30),
        address: String(customer.address).slice(0, 300)
      },
      items: verifiedItems,
      subtotal,
      deliveryFee,
      total,
      totalAmount: total,
      pricing: { subtotal, deliveryFee, total, cashbackEarned: 0 },
      paymentMethod: ["cash", "demo"].includes(paymentMethod) ? paymentMethod : "cash",
      paymentStatus: "pending",
      status: "Confirmed"
    });

    Promise.resolve(sendOrderToTelegram(order)).catch(error =>
      console.error("Telegram order notification failed:", error.message)
    );

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getOrderByCode = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderCode: req.params.code });
    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });
    if (req.user && req.user.role !== "admin" &&
        String(order.user || "") !== String(req.user._id)) {
      return res.status(403).json({ message: "Bu buyurtma sizga tegishli emas." });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const demoPayOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });
    if (order.paymentStatus === "paid") {
      return res.json({ message: "Buyurtma oldin to‘langan.", order });
    }

    order.paymentMethod = "demo";
    order.paymentStatus = "paid";
    order.demoPayment = true;
    await order.save();

    const cashback = Math.floor(Number(order.total || order.totalAmount || 0) * 0.02);
    const user = await User.findById(req.user._id);
    if (user && cashback > 0 && !order.cashbackGranted) {
      user.walletBalance = (user.walletBalance || 0) + cashback;
      user.loyaltyPoints = (user.loyaltyPoints || 0) + cashback;
      user.transactions.push({
        type: "cashback",
        amount: cashback,
        description: "Buyurtma uchun demo cashback",
        orderCode: order.orderCode || ""
      });
      order.cashbackGranted = true;
      order.cashbackEarned = cashback;
      await user.save();
      await order.save();
    }

    res.json({ message: "Demo to‘lov tasdiqlandi. Haqiqiy pul yechilmadi.", order, cashback });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });
    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const allowed = ["new", "Confirmed", "Preparing", "On the way", "Delivered", "Cancelled"];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: "Noto‘g‘ri buyurtma statusi." });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi." });
    res.json(order);
  } catch (error) {
    next(error);
  }
};
