import { Pinecone } from '@pinecone-database/pinecone';

export const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_DB_API_KEY!
});

// This is an integrated-embedding index. Pinecone creates the vectors using
// its configured llama-text-embed-v2 model when records are upserted.
export const pineconeIndex = pinecone.index("indexfirst");
