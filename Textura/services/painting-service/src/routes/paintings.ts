import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth, AuthRequest } from "../middleware/auth.js";
import { upload, processAndSaveImage } from "../upload.js";
import path from "path";
import fs from "fs/promises";

const router = Router();

const paintingSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  size: z.string().max(100).optional(),
});

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM paintings ORDER BY created_at DESC",
    );
    res.json({ paintings: result.rows });
  } catch (err) {
    console.error("List error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM paintings WHERE id = $1", [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Painting not found" });
    }
    res.json({ painting: result.rows[0] });
  } catch (err) {
    console.error("Get error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post(
  "/",
  requireAuth,
  upload.single("image"),
  async (req: AuthRequest, res) => {
    const parse = paintingSchema.safeParse(req.body);
    if (!parse.success) {
      return res
        .status(400)
        .json({ error: "Invalid input", details: parse.error.flatten() });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const { title, description, price, size } = parse.data;

    try {
      const imageFilename = await processAndSaveImage(
        req.file.buffer,
        req.file.originalname,
      );

      const result = await pool.query(
        `INSERT INTO paintings (title, description, price, size, image_filename, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
        [
          title,
          description || null,
          price,
          size || null,
          imageFilename,
          req.userId,
        ],
      );

      res.status(201).json({ painting: result.rows[0] });
    } catch (err) {
      console.error("Create error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

router.put(
  "/:id",
  requireAuth,
  upload.single("image"),
  async (req: AuthRequest, res) => {
    const parse = paintingSchema.partial().safeParse(req.body);
    if (!parse.success) {
      return res
        .status(400)
        .json({ error: "Invalid input", details: parse.error.flatten() });
    }

    try {
      const ownerCheck = await pool.query(
        "SELECT user_id, image_filename FROM paintings WHERE id = $1",
        [req.params.id],
      );
      if (ownerCheck.rows.length === 0) {
        return res.status(404).json({ error: "Painting not found" });
      }
      if (ownerCheck.rows[0].user_id !== req.userId) {
        return res.status(403).json({ error: "Not your painting" });
      }

      const oldImageFilename = ownerCheck.rows[0].image_filename;

      const fields: string[] = [];
      const values: any[] = [];
      let i = 1;
      for (const [key, val] of Object.entries(parse.data)) {
        fields.push(`${key} = $${i++}`);
        values.push(val);
      }

      if (req.file) {
        const newBaseName = await processAndSaveImage(
          req.file.buffer,
          req.file.originalname,
        );
        fields.push(`image_filename = $${i++}`);
        values.push(newBaseName);

        // Radera gamla bilder
        if (oldImageFilename) {
          const uploadDir = process.env.UPLOAD_DIR || "./uploads";
          const sizes = ["original", "large", "thumb"];
          for (const size of sizes) {
            const filePath = path.join(
              uploadDir,
              `${oldImageFilename}-${size}.jpg`,
            );
            try {
              await fs.unlink(filePath);
            } catch {
              // Filen kanske inte finns – ignorera
            }
          }
        }
      }

      fields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(req.params.id);

      const result = await pool.query(
        `UPDATE paintings SET ${fields.join(", ")} WHERE id = $${i} RETURNING *`,
        values,
      );

      res.json({ painting: result.rows[0] });
    } catch (err) {
      console.error("Update error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

// DELETE /api/paintings/:id (bara ägaren) – raderar även bilderna
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const ownerCheck = await pool.query(
      "SELECT user_id, image_filename FROM paintings WHERE id = $1",
      [req.params.id],
    );
    if (ownerCheck.rows.length === 0) {
      return res.status(404).json({ error: "Painting not found" });
    }
    if (ownerCheck.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: "Not your painting" });
    }

    const imageFilename = ownerCheck.rows[0].image_filename;

    // Radera bilderna från uploads/ (original, large, thumb)
    if (imageFilename) {
      const uploadDir = process.env.UPLOAD_DIR || "./uploads";
      const sizes = ["original", "large", "thumb"];
      for (const size of sizes) {
        const filePath = path.join(uploadDir, `${imageFilename}-${size}.jpg`);
        try {
          await fs.unlink(filePath);
        } catch {
          // Filen kanske inte finns – ignorera
        }
      }
    }

    await pool.query("DELETE FROM paintings WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
