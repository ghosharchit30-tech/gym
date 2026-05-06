const mongoose = require("mongoose");

const membershipPlanSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    durationMonths: { type: Number, required: true },
    price: { type: Number, required: true },
    facilities: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("MembershipPlan", membershipPlanSchema);
