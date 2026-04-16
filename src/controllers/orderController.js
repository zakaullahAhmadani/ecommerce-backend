import { AppError } from "../utils/appError.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

export async function createOrder(req, res) {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items?.length) {
    throw new AppError("Cart is empty", 400);
  }

  if (!shippingAddress?.trim() || !paymentMethod?.trim()) {
    throw new AppError("Shipping address and payment method are required", 400);
  }

  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });

  const normalizedItems = items.map((item) => {
    const product = products.find((entry) => entry._id.toString() === item.product);

    if (!product) {
      throw new AppError("One or more products are unavailable", 400);
    }

    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new AppError(`Invalid quantity for ${product.name}`, 400);
    }

    if (item.quantity > product.stock) {
      throw new AppError(`Not enough stock for ${product.name}`, 400);
    }

    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity
    };
  });

  const totalAmount = normalizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order = await Order.create({
    user: req.user._id,
    items: normalizedItems,
    shippingAddress: shippingAddress.trim(),
    paymentMethod: paymentMethod.trim(),
    totalAmount
  });

  await Promise.all(
    normalizedItems.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      })
    )
  );

  return res.status(201).json({ order });
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("items.product", "image category");
  return res.json({ orders });
}
