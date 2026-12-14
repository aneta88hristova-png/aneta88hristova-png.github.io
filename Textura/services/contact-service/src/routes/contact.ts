import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";

const router = Router();

const contactSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email().max(255),
  subject: z.string().min(2).max(255),
  message: z.string().min(10).max(5000),
});

router.post("/", async (req, res) => {
  const parse = contactSchema.safeParse(req.body);
  if (!parse.success) {
    return res
      .status(400)
      .json({ error: "Invalid input", details: parse.error.flatten() });
  }

  const { name, email, subject, message } = parse.data;

  try {
    const result = await pool.query(
      `INSERT INTO messages (name, email, subject, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, subject, created_at`,
      [name, email, subject, message],
    );

    res.status(201).json({ message: result.rows[0] });
  } catch (err) {
    console.error("Contact error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
