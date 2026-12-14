import "./config.js";
import express from "express";
import cors from "cors";
import ordersRoutes from "./routes/orders.js";

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "payment-service" });
});

app.use("/api/orders", ordersRoutes);

app.listen(PORT, () => {
  console.log(`✅ payment-service listening on http://localhost:${PORT}`);
});
