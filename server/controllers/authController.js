import jwt from "jsonwebtoken";
import User from "../models/User.js";

const normalizePhone = (value = "") => String(value).replace(/[^\d+]/g, "");
const signToken = (id) => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET sozlanmagan");
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email || "",
  phone: user.phone || "",
  role: user.role,
  loyaltyPoints: user.loyaltyPoints,
  membershipLevel: user.membershipLevel,
  walletBalance: user.walletBalance || 0,
  addresses: user.addresses || [],
  createdAt: user.createdAt
});

export const register = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const phone = normalizePhone(req.body.phone);
    const password = String(req.body.password || "");
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!name || !phone || password.length < 6) {
      return res.status(400).json({ message: "Ism, telefon va kamida 6 belgili parol kiriting." });
    }

    const query = [{ phone }];
    if (email) query.push({ email });
    if (await User.findOne({ $or: query })) {
      return res.status(409).json({ message: "Bu telefon yoki email oldin ro‘yxatdan o‘tgan." });
    }

    const user = await User.create({
      name, phone, password,
      ...(email ? { email } : {}),
      role: "customer",
      loyaltyPoints: 0,
      membershipLevel: "Bronze"
    });

    res.status(201).json({ token: signToken(user._id), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const identity = String(req.body.phone || req.body.email || req.body.identity || "").trim();
    const password = String(req.body.password || "");
    const normalized = normalizePhone(identity);
    const user = await User.findOne({
      $or: [{ phone: normalized }, { email: identity.toLowerCase() }]
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Telefon/email yoki parol noto‘g‘ri." });
    }

    res.json({ token: signToken(user._id), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: safeUser(req.user) });
};

export const updateProfile = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Ism bo‘sh bo‘lmasin." });
    req.user.name = name;
    await req.user.save();
    res.json({ user: safeUser(req.user) });
  } catch (error) {
    next(error);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    const address = String(req.body.address || "").trim();
    if (!address) return res.status(400).json({ message: "Manzil kiriting." });
    const makeDefault = Boolean(req.body.isDefault) || req.user.addresses.length === 0;
    if (makeDefault) req.user.addresses.forEach(item => { item.isDefault = false; });
    req.user.addresses.push({
      title: String(req.body.title || "Uy").slice(0, 40),
      address,
      entrance: String(req.body.entrance || "").slice(0, 40),
      floor: String(req.body.floor || "").slice(0, 20),
      apartment: String(req.body.apartment || "").slice(0, 20),
      isDefault: makeDefault
    });
    await req.user.save();
    res.status(201).json({ user: safeUser(req.user) });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    const address = req.user.addresses.id(req.params.addressId);
    if (!address) return res.status(404).json({ message: "Manzil topilmadi." });
    address.deleteOne();
    if (req.user.addresses.length && !req.user.addresses.some(item => item.isDefault)) {
      req.user.addresses[0].isDefault = true;
    }
    await req.user.save();
    res.json({ user: safeUser(req.user) });
  } catch (error) {
    next(error);
  }
};

export { safeUser };
