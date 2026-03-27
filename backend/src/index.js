require("dotenv").config();
require("express-async-errors");

const express = require("express");
const cors = require("cors");
const schemasRouter = require("./routes/schemas");
const validateRouter = require("./routes/validate");

const app = express();
const PORT = process.env.API_PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/schemas", schemasRouter);
app.use("/api/validate", validateRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ error: "Internal server error", message: err.message });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Schema Registry API running on port ${PORT}`);
});

module.exports = app;
