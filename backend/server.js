import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import requestLogger from "./middleware/requestLogger.js";

const app = express();

// Global middleware (runs for every request, in this order)
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Simple test route
app.get("/api/v1/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

export default app;