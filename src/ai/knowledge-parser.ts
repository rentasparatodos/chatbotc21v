
'use server';

/**
 * @fileOverview Utility to parse and chunk the knowledge base JSON.
 * This version simplifies the output to an array of strings.
 */

function processObject(obj: any, prefix = ''): string[] {
    let chunks: string[] = [];
    let currentText = prefix ? `${prefix}: ` : '';

    if (obj === null || typeof obj !== 'object') {
        return [];
    }

    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            const newPrefix = prefix ? `${prefix} > ${key}` : key;

            if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
                currentText += `${key}: ${value}. `;
            } else if (Array.isArray(value)) {
                // If array contains simple values, join them.
                if (value.every(item => typeof item === 'string' || typeof item === 'number')) {
                    currentText += `${key}: ${value.join(', ')}. `;
                } else {
                    // If array contains objects, process them recursively.
                    value.forEach(item => {
                        chunks.push(...processObject(item, newPrefix));
                    });
                }
            } else if (typeof value === 'object' && value !== null) {
                // For nested objects, push current text and recurse.
                if (currentText.trim().length > (prefix ? `${prefix}: `.length : 0)) {
                    chunks.push(currentText.trim());
                    currentText = prefix ? `${prefix}: ` : '';
                }
                chunks.push(...processObject(value, newPrefix));
            }
        }
    }

    if (currentText.trim().length > (prefix ? `${prefix}: `.length : 0)) {
        chunks.push(currentText.trim());
    }

    // Simple chunking logic if a single text blob becomes too large
    const finalChunks: string[] = [];
    chunks.forEach(chunk => {
        if (chunk.length > 1000) { // Arbitrary length limit
            for (let i = 0; i < chunk.length; i += 1000) {
                finalChunks.push(chunk.substring(i, i + 1000));
            }
        } else {
            finalChunks.push(chunk);
        }
    });
    
    return finalChunks.filter(c => c && c.trim() !== '');
}


export function knowledgeBaseToChunks(knowledgeBase: any): string[] {
    const allChunks: string[] = [];

    if (!knowledgeBase) return [];

    // Process 'informacion' section by traversing the object
    if (knowledgeBase.informacion) {
        allChunks.push(...processObject(knowledgeBase.informacion));
    }
    
    // Process 'faqs' as individual chunks
    if (Array.isArray(knowledgeBase.faqs)) {
        knowledgeBase.faqs.forEach((faq: { pregunta: string, respuesta: string }) => {
            if (faq.pregunta && faq.respuesta) {
              const faqText = `Pregunta Frecuente: ${faq.pregunta} Respuesta: ${faq.respuesta}`;
              allChunks.push(faqText);
            }
        });
    }

    // Final filter to remove any empty or whitespace-only strings
    return allChunks.filter(chunk => chunk && chunk.trim().length > 0);
}
