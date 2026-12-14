import './config.js';
import express from 'express';
import cors from 'cors';
import path from 'path';
import paintingsRoutes from './routes/paintings.js';

const app = express();
const PORT = process.env.PORT || 3002;
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.resolve(UPLOAD_DIR)));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'painting-service' });
});

app.use('/api/paintings', paintingsRoutes);

app.listen(PORT, () => {
  console.log(`✅ painting-service listening on http://localhost:${PORT}`);
});