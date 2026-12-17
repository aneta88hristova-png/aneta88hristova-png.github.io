import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/orders – lista alla ordrar
router.get('/orders', requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC'
    );

    const orders = await Promise.all(
      result.rows.map(async (order) => {
        const items = await pool.query(
          'SELECT * FROM order_items WHERE order_id = $1',
          [order.id]
        );
        return { ...order, items: items.rows };
      })
    );

    res.json({ orders });
  } catch (err) {
    console.error('Admin list orders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;