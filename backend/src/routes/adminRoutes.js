const express = require("express");
const { getDashboardAnalytics } = require("../controllers/adminController");
const { expiryNotifications } = require("../controllers/notificationController");
const { uploadProductImage } = require("../controllers/uploadController");
const { authorize, protect } = require("../middleware/auth");
const { uploadProductImage: uploadMiddleware } = require("../middleware/uploadProductImage");

const router = express.Router();

router.get("/analytics", protect, authorize("admin"), getDashboardAnalytics);
router.get("/notifications", protect, authorize("admin"), expiryNotifications);
router.post(
  "/upload-product-image",
  protect,
  authorize("admin"),
  (req, res, next) => {
    uploadMiddleware.single("image")(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message || "Upload failed" });
      next();
    });
  },
  uploadProductImage
);

module.exports = router;
