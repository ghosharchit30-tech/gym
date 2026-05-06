const express = require("express");
const {
  allSubscriptions,
  createPlan,
  deletePlan,
  listPlans,
  mySubscription,
  subscribePlan,
  updatePlan,
} = require("../controllers/gymController");
const { authorize, protect } = require("../middleware/auth");

const router = express.Router();

router.get("/plans", listPlans);
router.post("/plans", protect, authorize("admin"), createPlan);
router.put("/plans/:id", protect, authorize("admin"), updatePlan);
router.delete("/plans/:id", protect, authorize("admin"), deletePlan);
router.post("/subscriptions", protect, authorize("user", "admin"), subscribePlan);
router.get("/subscriptions/me", protect, authorize("user", "admin"), mySubscription);
router.get("/subscriptions", protect, authorize("admin"), allSubscriptions);

module.exports = router;
