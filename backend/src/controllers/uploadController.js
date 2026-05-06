const uploadProductImage = (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No image file uploaded" });
  const url = `/uploads/products/${req.file.filename}`;
  return res.json({ url });
};

module.exports = { uploadProductImage };
