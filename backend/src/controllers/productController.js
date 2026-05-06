const Product = require("../models/Product");

const validateProductPayload = (payload) => {
  const { name, price, stock, category } = payload;
  if (!name || !category) return "Name and category are required";
  if (Number.isNaN(Number(price)) || Number(price) < 0) return "Price must be a non-negative number";
  if (Number.isNaN(Number(stock)) || Number(stock) < 0) return "Stock must be a non-negative number";
  return null;
};

const listProducts = async (req, res) => {
  const { category, minPrice, maxPrice, q, page = 1, limit = 9 } = req.query;
  const query = {};
  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (q) query.name = { $regex: q, $options: "i" };

  const pageNum = Math.max(Number(page), 1);
  const limitNum = Math.max(Number(limit), 1);

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  return res.json({
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
};

const createProduct = async (req, res) => {
  const validationError = validateProductPayload(req.body);
  if (validationError) return res.status(400).json({ message: validationError });
  const product = await Product.create(req.body);
  return res.status(201).json(product);
};

const updateProduct = async (req, res) => {
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Provide at least one field to update" });
  }
  const candidate = { ...req.body };
  if (candidate.price !== undefined && (Number.isNaN(Number(candidate.price)) || Number(candidate.price) < 0)) {
    return res.status(400).json({ message: "Price must be a non-negative number" });
  }
  if (candidate.stock !== undefined && (Number.isNaN(Number(candidate.stock)) || Number(candidate.stock) < 0)) {
    return res.status(400).json({ message: "Stock must be a non-negative number" });
  }
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  return res.json(product);
};

const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  await product.deleteOne();
  return res.json({ message: "Product deleted" });
};

module.exports = { listProducts, createProduct, updateProduct, deleteProduct };
