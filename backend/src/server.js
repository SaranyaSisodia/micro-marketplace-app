require("dotenv").config();
const express  = require("express");
const cors     = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

app.use("/auth",      require("./routes/auth"));
app.use("/products",  require("./routes/products"));
app.use("/favorites", require("./routes/favorites"));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use((err, _req, res, _next) => res.status(500).json({ success: false, message: err.message }));

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/micro-marketplace")
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 API → http://localhost:${process.env.PORT || 5000}`)
    );
  })
  .catch((e) => { console.error("❌", e.message); process.exit(1); });
