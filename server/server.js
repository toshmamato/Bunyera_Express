import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import bunyeraV2Routes from "./routes/bunyeraV2.js";
import { startTelegramBot } from "./utils/telegramBot.js";

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
const allowedOrigins = new Set([
  "https://bunyera-express.vercel.app",
  "http://localhost:3000",
  process.env.CLIENT_URL?.replace(/\/$/, "")
].filter(Boolean));

const isAllowedVercelPreview = (origin) =>
  /^https:\/\/bunyera-express-[a-z0-9-]+-xondamirs-projects-1f9f256a\.vercel\.app$/i.test(origin);

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.has(origin) ||
      isAllowedVercelPreview(origin)
    ) {
      return callback(null, true);
    }

    return callback(new Error("CORS: Origin not allowed"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));

app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "BUNYERA EXPRESS API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/v2", bunyeraV2Routes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || "Server xatosi"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`BUNYERA EXPRESS API: ${PORT}`);
  try {
    startTelegramBot();
  } catch (error) {
    console.error("Telegram bot:", error.message);
  }
});