const MembershipPlan = require("../models/MembershipPlan");
const Subscription = require("../models/Subscription");

const listPlans = async (req, res) => {
  const plans = await MembershipPlan.find().sort({ price: 1 });
  return res.json(plans);
};

const createPlan = async (req, res) => {
  const { title, durationMonths, price } = req.body;
  if (!title || Number(durationMonths) <= 0 || Number(price) < 0) {
    return res.status(400).json({ message: "Invalid plan payload" });
  }
  const plan = await MembershipPlan.create(req.body);
  return res.status(201).json(plan);
};

const updatePlan = async (req, res) => {
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Provide at least one field to update" });
  }
  const plan = await MembershipPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!plan) return res.status(404).json({ message: "Plan not found" });
  return res.json(plan);
};

const deletePlan = async (req, res) => {
  const plan = await MembershipPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: "Plan not found" });
  await plan.deleteOne();
  return res.json({ message: "Plan deleted" });
};

const subscribePlan = async (req, res) => {
  if (!req.body.planId) return res.status(400).json({ message: "planId is required" });
  const plan = await MembershipPlan.findById(req.body.planId);
  if (!plan) return res.status(404).json({ message: "Plan not found" });

  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + plan.durationMonths);

  const subscription = await Subscription.create({
    user: req.user._id,
    plan: plan._id,
    startDate,
    endDate,
    status: "active",
  });

  return res.status(201).json(await subscription.populate("plan"));
};

const mySubscription = async (req, res) => {
  const subscription = await Subscription.findOne({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("plan");
  return res.json(subscription);
};

const allSubscriptions = async (req, res) => {
  const subscriptions = await Subscription.find().populate("user", "name email").populate("plan");
  return res.json(subscriptions);
};

module.exports = {
  listPlans,
  createPlan,
  updatePlan,
  deletePlan,
  subscribePlan,
  mySubscription,
  allSubscriptions,
};
