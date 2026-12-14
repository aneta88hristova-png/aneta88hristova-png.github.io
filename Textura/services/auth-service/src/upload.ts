import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG and WebP images are allowed'));
    }
  },
});

export async function processAndSaveImage(buffer: Buffer, originalName: string): Promise<string> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const ext = path.extname(originalName).toLowerCase() || '.jpg';
  const baseName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  // Original (max 2000px bred)
  const originalPath = path.join(UPLOAD_DIR, `${baseName}-original${ext}`);
  const originalBuffer = await sharp(buffer)
    .resize({ width: 2000, withoutEnlargement: true })
    .toFormat(ext === '.png' ? 'png' : 'jpeg', { quality: 90 })
    .toBuffer();
  await fs.writeFile(originalPath, originalBuffer);

  // Large (max 1200px)
  const largePath = path.join(UPLOAD_DIR, `${baseName}-large${ext}`);
  const largeBuffer = await sharp(buffer)
    .resize({ width: 1200, withoutEnlargement: true })
    .toFormat(ext === '.png' ? 'png' : 'jpeg', { quality: 85 })
    .toBuffer();
  await fs.writeFile(largePath, largeBuffer);

  // Thumbnail (max 400px)
  const thumbPath = path.join(UPLOAD_DIR, `${baseName}-thumb${ext}`);
  const thumbBuffer = await sharp(buffer)
    .resize({ width: 400, withoutEnlargement: true })
    .toFormat(ext === '.png' ? 'png' : 'jpeg', { quality: 80 })
    .toBuffer();
  await fs.writeFile(thumbPath, thumbBuffer);

  return baseName;
}