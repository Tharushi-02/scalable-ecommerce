-- Up Migration
CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE products ADD COLUMN embedding vector(384);
CREATE INDEX products_embedding_idx ON products USING hnsw (embedding vector_cosine_ops);

-- Down Migration
DROP INDEX IF EXISTS products_embedding_idx;
ALTER TABLE products DROP COLUMN IF EXISTS embedding;