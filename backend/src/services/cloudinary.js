import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function uploadMedia(file, folder = 'general') {
  if (!file) throw new Error('No file provided.');

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const fullFolder = `our-little-corner/${folder}`;
    const toSign = `folder=${fullFolder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    const form = new FormData();
    form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', fullFolder);
    form.append('signature', signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: form,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Cloudinary upload failed.');
    }
    return { url: data.secure_url, fileName: file.originalname, size: file.size };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required in production.'
    );
  }

  const safeFolder = path.basename(folder);
  const uploadDir = path.join(process.cwd(), 'uploads', safeFolder);
  await fs.mkdir(uploadDir, { recursive: true });
  const ext = path.extname(file.originalname) || '.bin';
  const uniqueName = `${crypto.randomUUID()}${ext}`;
  await fs.writeFile(path.join(uploadDir, uniqueName), file.buffer);

  return {
    url: `/uploads/${safeFolder}/${uniqueName}`,
    fileName: file.originalname,
    size: file.size,
  };
}
