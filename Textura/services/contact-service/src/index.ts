import "./config.js";
import express from "express";
import cors from "cors";
import contactRoutes from "./routes/contact.js";
import subscribeRoutes from "./routes/subscribe.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "contact-service" });
});

app.use("/api/contact", contactRoutes);
app.use("/api/subscribe", subscribeRoutes);
app.use("/api/admin", adminRoutes);

app.listen(PORT, () => {
  console.log(`✅ contact-service listening on http://localhost:${PORT}`);
});