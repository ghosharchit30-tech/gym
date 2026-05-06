const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const getDashboardAnalytics = async (req, res) => {
  const [users, products, orders] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Product.countDocuments(),
    Order.find(),
  ]);

  const totalSales = orders.reduce((acc, order) => acc + order.totalAmount, 0);
  const lowStock = await Product.find({ stock: { $lt: 5 } }).select("name stock");

  return res.json({
    users,
    products,
    totalOrders: orders.length,
    totalSales,
    lowStock,
  });
};

module.exports = { getDashboardAnalytics };
