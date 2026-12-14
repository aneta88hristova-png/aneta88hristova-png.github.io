import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';

const router = Router();

const subscribeSchema = z.object({
  email: z.string().email().max(255),
  name: z.string().max(255).optional(),
});

router.post('/', async (req, res) => {
  const parse = subscribeSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
  }

  const { email, name } = parse.data;

  try {
    const existing = await pool.query(
      'SELECT id, active FROM subscribers WHERE email = $1',
      [email]
    );

    if (existing.rows.length > 0) {
      if (existing.rows[0].active) {
        return res.status(409).json({ error: 'Already subscribed' });
      }
      await pool.query('UPDATE subscribers SET active = TRUE WHERE email = $1', [email]);
      return res.json({ message: 'Subscription reactivated' });
    }

    const result = await pool.query(
      `INSERT INTO subscribers (email, name)
       VALUES ($1, $2)
       RETURNING id, email, name, subscribed_at`,
      [email, name || null]
    );

    res.status(201).json({ subscriber: result.rows[0] });
  } catch (err) {
    console.error('Subscribe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;