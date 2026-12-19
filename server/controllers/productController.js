import Product from "../models/Product.js";
import Category from "../models/Category.js";

export const getProducts = async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.categoryName = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }, { categoryName: regex }];
    }

    let sortQuery = { rating: -1, createdAt: -1 };
    if (sort === "price-asc") sortQuery = { price: 1 };
    if (sort === "price-desc") sortQuery = { price: -1 };

    const products = await Product.find(filter).sort(sortQuery);
    res.json(products);
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, category, description, price, image, prepTime, rating } = req.body;
    let catDoc = await Category.findOne({ name: category });
    if (!catDoc) {
      const slug = (category || "general").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      catDoc = await Category.create({ name: category || "General", slug });
    }

    const product = await Product.create({
      name,
      category: catDoc._id,
      categoryName: catDoc.name,
      description,
      price: Number(price),
      image:
        image ||
        "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80",
      prepTime: prepTime || "20 min",
      rating: Number(rating) || 4.9,
    });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};