import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/messages – lista alla meddelanden
router.get('/messages', requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json({ messages: result.rows });
  } catch (err) {
    console.error('Admin list messages error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/admin/messages/:id/read – markera som läst
router.patch('/messages/:id/read', requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE messages SET read = TRUE WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }
    res.json({ message: result.rows[0] });
  } catch (err) {
    console.error('Admin mark read error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/admin/messages/:id – ta bort meddelande
router.delete('/messages/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM messages WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Admin delete message error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/subscribers – lista alla prenumeranter
router.get('/subscribers', requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscribers ORDER BY subscribed_at DESC');
    res.json({ subscribers: result.rows });
  } catch (err) {
    console.error('Admin list subscribers error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;