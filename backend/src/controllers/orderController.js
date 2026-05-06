const Order = require("../models/Order");
const Product = require("../models/Product");

const checkout = async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order items are required" });
  }

  let totalAmount = 0;
  const normalizedItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.stock < item.quantity) {
      return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
    }

    product.stock -= item.quantity;
    await product.save();

    totalAmount += product.price * item.quantity;
    normalizedItems.push({
      product: product._id,
      quantity: item.quantity,
      price: product.price,
    });
  }

  const order = await Order.create({
    user: req.user._id,
    items: normalizedItems,
    totalAmount,
    paymentStatus: "paid",
  });

  return res.status(201).json(await order.populate("items.product"));
};

const myOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate("items.product").sort({ createdAt: -1 });
  return res.json(orders);
};

const allOrders = async (req, res) => {
  const orders = await Order.find().populate("user", "name email").populate("items.product").sort({ createdAt: -1 });
  return res.json(orders);
};

module.exports = { checkout, myOrders, allOrders };
