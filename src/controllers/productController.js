import { AppError } from "../utils/appError.js";
import Product from "../models/Product.js";

export async function getProducts(req, res) {
  const { search = "", category = "" } = req.query;
  const filter = {};

  if (search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { description: { $regex: search.trim(), $options: "i" } }
    ];
  }

  if (category.trim()) {
    filter.category = category.trim();
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  const categories = await Product.distinct("category");

  return res.json({ products, categories });
}

export async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return res.json({ product });
}
