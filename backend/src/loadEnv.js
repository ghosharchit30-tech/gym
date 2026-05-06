const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

/**
 * Ensures MongoDB URI includes a database name so data lands in app DB (default: gymshop).
 */
function normalizeMongoUri(uri) {
  const fallback = "mongodb://127.0.0.1:27017/gymshop";
  const trimmed = String(uri ?? "").trim();
  if (!trimmed) return fallback;

  const qIndex = trimmed.indexOf("?");
  const main = qIndex >= 0 ? trimmed.slice(0, qIndex) : trimmed;
  const query = qIndex >= 0 ? trimmed.slice(qIndex) : "";

  if (/^mongodb(\+srv)?:\/\/[^/]+\/.+/.test(main)) return trimmed;

  const base = main.replace(/\/$/, "");
  if (/^mongodb(\+srv)?:\/\/[^/?]+$/.test(base)) return `${base}/gymshop${query}`;

  return trimmed;
}

process.env.MONGO_URI = normalizeMongoUri(process.env.MONGO_URI);

const jwt = String(process.env.JWT_SECRET ?? "").trim();
if (!jwt) {
  process.env.JWT_SECRET = "development-jwt-secret-change-me";
  console.warn(
    "[env] JWT_SECRET is not set in backend/.env — using insecure development default for auth. " +
      "Add a line: JWT_SECRET=your_long_random_secret (uncomment if needed)."
  );
}

module.exports = { normalizeMongoUri };
