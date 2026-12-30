import os from 'node:os';
import path from 'node:path';
import { pipeline, env } from '@huggingface/transformers';

// The container user can't write inside node_modules, so cache the model in tmp.
env.cacheDir = path.join(os.tmpdir(), 'hf-cache');

let extractorPromise;

function getExtractor() {
  // Load the model once, on first use.
  extractorPromise ??= pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
    dtype: 'q8',
  }).catch((err) => {
    extractorPromise = undefined; // allow a retry after a failed download
    throw err;
  });
  return extractorPromise;
}

export async function embed(texts) {
  const extractor = await getExtractor();
  const output = await extractor(texts, { pooling: 'mean', normalize: true });
  return output.tolist();
}