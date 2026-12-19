import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const addressSchema = new mongoose.Schema({
  title: { type: String, trim: true, maxlength: 40 },
  address: { type: String, required: true, trim: true, maxlength: 300 },
  entrance: { type: String, default: "", maxlength: 40 },
  floor: { type: String, default: "", maxlength: 20 },
  apartment: { type: String, default: "", maxlength: 20 },
  isDefault: { type: Boolean, default: false }
}, { timestamps: true });

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ["cashback", "demo_payment", "adjustment"], required: true },
  amount: { type: Number, required: true },
  description: { type: String, default: "" },
  orderCode: { type: String, default: "" }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: undefined,
    sparse: true,
    unique: true
  },
  phone: {
    type: String,
    trim: true,
    default: undefined,
    sparse: true,
    unique: true
  },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ["customer", "admin"], default: "customer", index: true },
  loyaltyPoints: { type: Number, default: 0, min: 0 },
  membershipLevel: {
    type: String,
    enum: ["Bronze", "Silver", "Gold", "Black"],
    default: "Bronze"
  },
  walletBalance: { type: Number, default: 0, min: 0 },
  addresses: { type: [addressSchema], default: [] },
  transactions: { type: [transactionSchema], default: [] }
}, { timestamps: true });

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(12));
  }
});

userSchema.methods.matchPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.models.User || mongoose.model("User", userSchema);
