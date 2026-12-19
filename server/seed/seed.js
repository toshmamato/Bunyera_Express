import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

dotenv.config();

const categoriesData = [
  { name: "Pizza", slug: "pizza", sortOrder: 1, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80" },
  { name: "Burgers", slug: "burgers", sortOrder: 2, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80" },
  { name: "Sushi", slug: "sushi", sortOrder: 3, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80" },
  { name: "Pasta", slug: "pasta", sortOrder: 4, image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80" },
  { name: "Salads", slug: "salads", sortOrder: 5, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80" },
  { name: "Desserts", slug: "desserts", sortOrder: 6, image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80" },
];

const productsData = [
  {
    name: "Black Truffle Burrata Pizza",
    categoryName: "Pizza",
    price: 28,
    rating: 4.9,
    prepTime: "20 min",
    description: "Wood-fired sourdough, shaved Norcia black truffle, creamy Pugliese burrata, aged Parmigiano.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "A5 Wagyu Truffle Burger",
    categoryName: "Burgers",
    price: 32,
    rating: 5.0,
    prepTime: "15 min",
    description: "Seared Wagyu patty, toasted brioche, caramelized shallots, aged Comté cheese, truffle aioli.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Omakase Sashimi Selection",
    categoryName: "Sushi",
    price: 42,
    rating: 4.9,
    prepTime: "15 min",
    description: "Chef's 12-piece selection of bluefin otoro, Hokkaido scallop, Scottish salmon, and fresh wasabi.",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Tagliolini al Tartufo Nero",
    categoryName: "Pasta",
    price: 27,
    rating: 4.9,
    prepTime: "16 min",
    description: "Handmade egg tagliolini tossed in cultured butter, 36-month Parmigiano, and fresh black truffle.",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Burrata & Heirloom Fig Salad",
    categoryName: "Salads",
    price: 19,
    rating: 4.7,
    prepTime: "10 min",
    description: "Organic baby arugula, fresh figs, roasted pistachios, 12-year Modena balsamic reduction.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Kyoto Matcha Tiramisu",
    categoryName: "Desserts",
    price: 16,
    rating: 5.0,
    prepTime: "10 min",
    description: "Ceremonial Uji matcha, whipped mascarpone cream, espresso-soaked savoiardi, gold dust.",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
  },
];

const runSeed = async () => {
  await connectDB();
  await Category.deleteMany({});
  await Product.deleteMany({});

  const insertedCats = await Category.insertMany(categoriesData);
  const catMap = Object.fromEntries(insertedCats.map((c) => [c.name, c._id]));

  const formattedProducts = productsData.map((p) => ({
    ...p,
    category: catMap[p.categoryName],
  }));

  await Product.insertMany(formattedProducts);
  console.log("Seed muvaffaqiyatli yakunlandi: kategoriyalar va taomlar yuklandi!");
  process.exit(0);
};

runSeed();