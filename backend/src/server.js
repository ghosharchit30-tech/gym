require("./loadEnv");

const path = require("path");
const cors = require("cors");
const express = require("express");
const morgan = require("morgan");
const connectDb = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const gymRoutes = require("./routes/gymRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

connectDb();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({ message: "Gym + Shop API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/gym", gymRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  return res.status(500).json({ message: error.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
