import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { products } from "../data/products.js";
import Product from "../models/Product.js";

dotenv.config();

async function seedProducts() {
  try {
    await connectDB();
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log("Products seeded");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

seedProducts();
