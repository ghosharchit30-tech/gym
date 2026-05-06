require("../loadEnv");

const mongoose = require("mongoose");
const connectDb = require("../config/db");
const User = require("../models/User");
const MembershipPlan = require("../models/MembershipPlan");
const Product = require("../models/Product");

const seed = async () => {
  try {
    await connectDb();

    await Promise.all([User.deleteMany(), MembershipPlan.deleteMany(), Product.deleteMany()]);

    await User.create([
      { name: "Admin", email: "admin@gymshop.com", password: "admin123", role: "admin" },
      { name: "John Doe", email: "john@gymshop.com", password: "user123", role: "user" },
    ]);

    await MembershipPlan.create([
      { title: "Basic Monthly", durationMonths: 1, price: 39, facilities: ["Gym Floor", "Locker"] },
      { title: "Premium Quarterly", durationMonths: 3, price: 99, facilities: ["Gym Floor", "Classes", "Sauna"] },
    ]);

    await Product.create([
      {
        name: "Whey Protein",
        description: "24g protein per serving.",
        price: 45,
        stock: 20,
        category: "Supplements",
        image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d",
      },
      {
        name: "Lifting Gloves",
        description: "Breathable grip gloves for heavy lifts.",
        price: 19,
        stock: 35,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
      },
    ]);

    console.log("Seed completed.");
  } catch (err) {
    console.error("Seed failed:", err.message);
    console.error("Check: MongoDB is running and MONGO_URI in backend/.env is correct (see backend/.env.example).");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
    process.exit(process.exitCode ?? 0);
  }
};

seed();
