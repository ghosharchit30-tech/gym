const Subscription = require("../models/Subscription");

const expiryNotifications = async (req, res) => {
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + 7);

  const notifications = await Subscription.find({
    endDate: { $lte: thresholdDate },
    status: "active",
  })
    .populate("user", "name email")
    .populate("plan", "title");

  return res.json(
    notifications.map((sub) => ({
      user: sub.user,
      plan: sub.plan,
      endDate: sub.endDate,
      message: `Subscription for ${sub.plan.title} expires soon.`,
    }))
  );
};

module.exports = { expiryNotifications };
