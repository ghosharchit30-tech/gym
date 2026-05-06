const express = require("express");
const { allOrders, checkout, myOrders } = require("../controllers/orderController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.post("/checkout", protect, authorize("user", "admin"), checkout);
router.get("/my-orders", protect, authorize("user", "admin"), myOrders);
router.get("/", protect, authorize("admin"), allOrders);

module.exports = router;
