const express = require("express");
const { createProduct, deleteProduct, listProducts, updateProduct } = require("../controllers/productController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", listProducts);
router.post("/", protect, authorize("admin"), createProduct);
router.put("/:id", protect, authorize("admin"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
