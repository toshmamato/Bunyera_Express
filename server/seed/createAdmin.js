import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  await connectDB();
  const email = (process.env.ADMIN_EMAIL || "admin@bunyera.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin12345!";
  const name = process.env.ADMIN_NAME || "Bunyera Admin";

  let user = await User.findOne({ email });
  if (user) {
    user.role = "admin";
    if (password) user.password = password;
    await user.save();
    console.log(`Admin foydalanuvchi yangilandi: ${email}`);
  } else {
    user = await User.create({ name, email, password, role: "admin", membershipLevel: "Black", loyaltyPoints: 5000 });
    console.log(`Yangi admin yaratildi: ${email}`);
  }
  process.exit(0);
};

createAdmin();