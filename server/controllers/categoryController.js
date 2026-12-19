import Category from "../models/Category.js";

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, image, sortOrder } = req.body;
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
    const category = await Category.create({ name, slug, image: image || "", sortOrder: sortOrder || 0 });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};