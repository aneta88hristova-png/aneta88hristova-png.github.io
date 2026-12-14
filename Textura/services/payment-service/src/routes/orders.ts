import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { requireAuth, AuthRequest } from '../middleware/auth.js';

const router = Router();

const createOrderSchema = z.object({
  painting_ids: z.array(z.number().int().positive()).min(1),
});

// GET /api/orders – lista användarens ordrar
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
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
    console.error('List orders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/orders/:id – en order (bara ägaren)
router.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const items = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [req.params.id]
    );

    res.json({ order: { ...orderResult.rows[0], items: items.rows } });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/orders – skapa order
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parse = createOrderSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid input', details: parse.error.flatten() });
  }

  const { painting_ids } = parse.data;

  try {
    const paintingsResult = await pool.query(
      'SELECT id, title, price, image_filename, sold FROM paintings WHERE id = ANY($1)',
      [painting_ids]
    );

    if (paintingsResult.rows.length !== painting_ids.length) {
      return res.status(404).json({ error: 'Some paintings not found' });
    }

    const soldPaintings = paintingsResult.rows.filter((p) => p.sold);
    if (soldPaintings.length > 0) {
      return res.status(409).json({
        error: 'Some paintings are already sold',
        sold: soldPaintings.map((p) => p.id)
      });
    }

    const total = paintingsResult.rows.reduce(
      (sum, p) => sum + Number(p.price),
      0
    );

    const orderResult = await pool.query(
      `INSERT INTO orders (user_id, total, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [req.userId, total]
    );

    const order = orderResult.rows[0];

    for (const painting of paintingsResult.rows) {
      await pool.query(
        `INSERT INTO order_items (order_id, painting_id, title, price, image_filename)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, painting.id, painting.title, painting.price, painting.image_filename]
      );
    }

    const items = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [order.id]
    );

    res.status(201).json({ order: { ...order, items: items.rows } });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/orders/:id/pay – "betala" (mock)
router.post('/:id/pay', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderResult = await pool.query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];
    if (order.status === 'paid') {
      return res.status(400).json({ error: 'Order already paid' });
    }

    const items = await pool.query(
      'SELECT painting_id FROM order_items WHERE order_id = $1',
      [order.id]
    );

    const paintingIds = items.rows.map((i) => i.painting_id);
    await pool.query(
      'UPDATE paintings SET sold = TRUE, sold_at = CURRENT_TIMESTAMP WHERE id = ANY($1)',
      [paintingIds]
    );

    const paymentRef = `MOCK-${Date.now()}`;
    const updatedOrder = await pool.query(
      `UPDATE orders
       SET status = 'paid', payment_reference = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [paymentRef, order.id]
    );

    res.json({
      order: { ...updatedOrder.rows[0], items: items.rows },
      message: 'Payment successful (mock)'
    });
  } catch (err) {
    console.error('Pay error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;