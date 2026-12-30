import { pool } from './pool.js';
import { embed } from '../utils/embeddings.js';

const BATCH_SIZE = 32;
let total = 0;

try {
  while (true) {
    const { rows } = await pool.query(
      `SELECT p.id, p.name, p.description, c.name AS category
         FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.embedding IS NULL
        ORDER BY p.id LIMIT $1`,
      [BATCH_SIZE],
    );
    if (rows.length === 0) break;

    const vectors = await embed(
      rows.map((r) => `${r.name}. ${r.category}. ${r.description ?? ''}`),
    );

    await pool.query(
      `UPDATE products p SET embedding = v.embedding::vector
         FROM unnest($1::bigint[], $2::text[]) AS v(id, embedding)
        WHERE p.id = v.id`,
      [rows.map((r) => r.id), vectors.map((v) => JSON.stringify(v))],
    );

    total += rows.length;
    console.log(`Embedded ${total} products`);
  }
} finally {
  await pool.end();
}