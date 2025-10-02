
'use server';

/**
 * @fileOverview Script to index knowledge base and properties into Firestore for vector search.
 * This script uses the Genkit Document object for a more robust and idiomatic approach.
 *
 * To run this script, use the command: `npm run index-knowledge`
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { Document } from 'genkit/retriever';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';
import knowledge from '@/lib/knowledge-base.json';
import properties from '@/lib/propc21v.json';
import { knowledgeBaseToChunks } from './knowledge-parser';

// Use the embedder from the configured googleAI plugin
const embedder = googleAI.embedder('text-embedding-004');

// Initialize Firebase Admin SDK
if (!getApps().length) {
  try {
      initializeApp();
  } catch (e) {
      console.error("Failed to initialize Firebase Admin SDK. Ensure GOOGLE_APPLICATION_CREDENTIALS is set correctly in your environment.", e);
      process.exit(1);
  }
}

const db = getFirestore();
db.settings({ ignoreUndefinedProperties: true });

function isValidEmbedding(v: unknown): v is number[] {
  return Array.isArray(v) && v.length > 0 && v.every(Number.isFinite);
}

async function embedWithDocuments(chunks: { id: string; content: string }[]) {
  const docs = chunks.map(c =>
    Document.fromText((c.content ?? '').trim(), {
      id: c.id,
    })
  );

  const BATCH_SIZE = 32;
  const out: { id: string; content: string; embedding?: number[] }[] = [];
  
  console.log(`Generating embeddings for ${docs.length} documents in batches of ${BATCH_SIZE}...`);

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batchDocs = docs.slice(i, i + BATCH_SIZE);
    try {
        const res = await ai.embed({ embedder, documents: batchDocs });
        
        for (let k = 0; k < batchDocs.length; k++) {
            const doc = batchDocs[k];
            const originalChunk = chunks[i + k];
            out.push({
                id: doc.id!,
                content: originalChunk.content,
                embedding: res.embeddings?.[k]?.embedding,
            });
        }
    } catch (error) {
        console.error(`Error processing batch starting at index ${i}:`, error);
        // Add failing documents to the output without embedding to avoid losing them
        for (let k = 0; k < batchDocs.length; k++) {
             const originalChunk = chunks[i + k];
             out.push({
                id: originalChunk.id,
                content: originalChunk.content,
                embedding: undefined,
            });
        }
    }
  }
  return out;
}

async function main() {
  console.log('Starting indexing process...');
  const COLLECTION_NAME = 'knowledge_base_c21';
  const collectionRef = db.collection(COLLECTION_NAME);

  // 1. Delete existing documents
  console.log(`Deleting existing documents from '${COLLECTION_NAME}'...`);
  const snapshot = await collectionRef.limit(500).get();
  if (!snapshot.empty) {
    const writeBatch = db.batch();
    snapshot.docs.forEach((doc) => writeBatch.delete(doc.ref));
    await writeBatch.commit();
    console.log(`${snapshot.size} existing documents deleted.`);
  } else {
    console.log('Collection is already empty.');
  }

  // 2. Prepare chunks from all sources
  let allChunks: { id: string; content: string }[] = [];

  console.log('Processing general knowledge base...');
  const knowledgeChunks = knowledgeBaseToChunks(knowledge.knowledgeBase);
  allChunks.push(...knowledgeChunks.map((content, i) => ({ id: `kb_${i}`, content })));
  console.log(`Created ${knowledgeChunks.length} chunks from knowledge base.`);
  
  console.log('Processing properties...');
  let propertyChunksCount = 0;
  for (const city of properties) {
    for (const prop of city.propiedades) {
      const propText = `Propiedad en ${city.ciudad}: Tipo: ${prop.tipo}, Precio: ${prop.precio}, Tamaño: ${prop.tamano_m2} m², Agente: ${prop.agente.nombre} (${prop.agente.email}). Más información en: ${prop.link}`;
      allChunks.push({ id: `prop_${city.ciudad}_${propertyChunksCount}`, content: propText });
      propertyChunksCount++;
    }
  }
  console.log(`Created ${propertyChunksCount} chunks from properties.`);

  // Filter out any empty/invalid chunks before embedding
  const validChunks = allChunks.filter(chunk => chunk.content && chunk.content.trim().length > 0);
  const invalidCount = allChunks.length - validChunks.length;
  if (invalidCount > 0) {
      console.warn(`[indexing] Discarded ${invalidCount} invalid or empty chunks.`);
  }

  if (validChunks.length === 0) {
      console.log("No valid chunks to index. Exiting.");
      return;
  }

  // 3. Embed and get items with embeddings
  const itemsWithEmbeddings = await embedWithDocuments(validChunks);

  // 4. Write to Firestore
  console.log("Writing documents to Firestore...");
  const writeBatch = db.batch();
  let writeCount = 0;

  for (const item of itemsWithEmbeddings) {
    const data: { content: string; embedding?: number[] } = { content: item.content };
    if (isValidEmbedding(item.embedding)) {
      data.embedding = item.embedding;
    } else {
      console.warn(`[indexing] No valid embedding for item with ID ${item.id}. Saving without 'embedding'.`);
    }
    // Use the chunk's own ID as the document ID for consistency
    writeBatch.set(collectionRef.doc(), data); 
    writeCount++;
  }
  
  if (writeCount > 0) {
    await writeBatch.commit();
  }
  
  console.log('-------------------------------------------');
  console.log('✅ Indexing complete!');
  console.log(`Total documents indexed: ${writeCount}`);
  console.log('You can now run the application.');
  console.log('-------------------------------------------');
}

main().catch((err) => {
  console.error('An unexpected error occurred during indexing:', err);
  process.exit(1);
});
