import pg from 'pg';

const { Pool } = pg;

const rawUrl = process.env.DATABASE_URL || '';
// node-postgres (pg) can fail with Neon's channel_binding=require param
const cleanConnectionString = rawUrl
  .replace(/([?&])channel_binding=require(&?)/i, (_, p1, p2) => (p2 ? p1 : ''))
  .replace(/[?&]$/, '');

if (!cleanConnectionString) {
  console.warn('Warning: DATABASE_URL is not set. Database queries will fail until configured.');
}

const pool = new Pool({
  connectionString: cleanConnectionString,
  ssl: cleanConnectionString.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export default pool;
