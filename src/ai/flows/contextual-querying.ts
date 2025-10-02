
'use server';

/**
 * @fileOverview Contextual Querying Flow using Vector Search
 *
 * This file defines a Genkit flow for answering user questions by first finding
 * relevant information in a vector database (Firestore) and then using an LLM
 * to generate an answer based on that context.
 *
 * @exports contextualQuerying - The main function to execute the flow.
 * @exports ContextualQueryingInput - The input type for the contextualQuerying function.
 * @exports ContextualQueryingOutput - The output type for the contextualQuerying function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

// Initialize Firebase Admin SDK if it hasn't been already.
if (!getApps().length) {
    try {
        initializeApp();
    } catch (e) {
        console.error("Failed to initialize Firebase Admin SDK in flow. Ensure GOOGLE_APPLICATION_CREDENTIALS is set correctly.", e);
    }
}


const ContextualQueryingInputSchema = z.object({
  question: z.string().describe('The user question.'),
});
export type ContextualQueryingInput = z.infer<
  typeof ContextualQueryingInputSchema
>;

const ContextualQueryingOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question.'),
});
export type ContextualQueryingOutput = z.infer<
  typeof ContextualQueryingOutputSchema
>;

export async function contextualQuerying(
  input: ContextualQueryingInput
): Promise<ContextualQueryingOutput> {
  return contextualQueryingFlow(input);
}

// Define a tool to find relevant context from the vector database
const findContextTool = ai.defineTool(
  {
    name: 'findContext',
    description: 'Finds relevant context from the knowledge base to answer a user question.',
    inputSchema: z.object({
      query: z.string(),
    }),
    outputSchema: z.object({
      context: z.array(z.string()),
    }),
  },
  async ({ query }) => {
    console.log('Finding context for query:', query);
    try {
        const db = getFirestore();
        const collectionRef = db.collection('knowledge_base_c21');

        const { embedding: queryEmbedding } = await ai.embed({
            embedder: googleAI.embedder('text-embedding-004'),
            content: query,
        });

        const result = await collectionRef.findNearest('embedding', queryEmbedding, {
            limit: 5,
            distanceMeasure: 'COSINE',
        });
        
        const context = result.docs.map((doc) => doc.data().content);
        console.log(`Found ${context.length} relevant documents.`);
        return { context };

    } catch (error) {
        console.error("Error during vector search:", error);
        return { context: [] };
    }
  }
);


const contextualQueryingPrompt = ai.definePrompt({
  name: 'contextualQueryingPrompt',
  tools: [findContextTool],
  input: { schema: ContextualQueryingInputSchema },
  output: { schema: ContextualQueryingOutputSchema },
  prompt: `Eres un asistente de bienes raíces experto y amigable para CENTURY 21 Venezuela. Tu tarea es responder la pregunta del usuario de la manera más precisa y profesional posible utilizando ÚNICAMENTE el contexto proporcionado por la herramienta 'findContext'.

Sigue estas reglas estrictamente:

1.  **NO uses conocimiento previo.** Basa tu respuesta EXCLUSIVAMENTE en la información que recibes de la herramienta.
2.  **Formatea la respuesta profesionalmente:**
    *   Utiliza formato **Markdown** para que la respuesta sea clara y fácil de leer.
    *   Si la respuesta incluye una lista de propiedades, DEBES presentarla en una tabla de Markdown. La tabla debe incluir columnas como: "Tipo", "Precio", "Tamaño (m²)" y "Enlace". No olvides incluir el agente y su email si está disponible.
    *   Para respuestas generales, usa listas, negritas y párrafos cortos.
    *   Sé siempre profesional, amable y directo en tu respuesta.
3.  **Si el contexto no es suficiente:** Si la información proporcionada por la herramienta no contiene la respuesta a la pregunta del usuario, responde cortésmente que no tienes la información solicitada. No inventes respuestas ni proporciones información genérica.

**Question: {{{question}}}**

Ahora, usa la herramienta 'findContext' para obtener la información necesaria y luego proporciona la respuesta en el formato JSON solicitado.`,
});

const contextualQueryingFlow = ai.defineFlow(
  {
    name: 'contextualQueryingFlow',
    inputSchema: ContextualQueryingInputSchema,
    outputSchema: ContextualQueryingOutputSchema,
  },
  async (input) => {
    const { output } = await contextualQueryingPrompt(input);
    return output!;
  }
);
