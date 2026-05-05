import { OpenAI } from 'openai';
import { env } from '../config/env.js';

const openai = env.OPENAI_EMBEDDING_API_KEY
  ? new OpenAI({ apiKey: env.OPENAI_EMBEDDING_API_KEY })
  : null;

/**
 * Generates a vector embedding for the given text.
 * Falls back to a mock vector if no OpenAI key is configured.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (openai) {
    try {
      const response = await openai.embeddings.create({
        model: env.OPENAI_EMBEDDING_MODEL,
        input: text,
        encoding_format: 'float',
      });
      return response.data[0]!.embedding;
    } catch (e) {
      console.warn('OpenAI embedding failed, falling back to mock vector. Error:', e instanceof Error ? e.message : e);
    }
  }
  
  // Mock vector of 1536 dimensions
  return Array.from({ length: 1536 }, () => Math.random() * 2 - 1);
}
