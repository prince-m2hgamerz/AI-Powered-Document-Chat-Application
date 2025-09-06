import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { HfInference } from '@huggingface/inference';

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

export class DocumentProcessor {
  constructor() {
    this.maxChunkSize = 1000;
    this.overlapSize = 100;
  }

  async extractText(buffer, mimetype) {
    try {
      switch (mimetype) {
        case 'application/pdf':
          const pdfData = await pdfParse(buffer);
          return pdfData.text;
        
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          const docxResult = await mammoth.extractRawText({ buffer });
          return docxResult.value;
        
        case 'text/plain':
          return buffer.toString('utf-8');
        
        default:
          throw new Error(`Unsupported file type: ${mimetype}`);
      }
    } catch (error) {
      console.error('Text extraction error:', error);
      throw new Error(`Failed to extract text: ${error.message}`);
    }
  }

  chunkText(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if (!trimmedSentence) continue;

      const potentialChunk = currentChunk + (currentChunk ? '. ' : '') + trimmedSentence;
      
      if (potentialChunk.length <= this.maxChunkSize) {
        currentChunk = potentialChunk;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk.trim() + '.');
        }
        currentChunk = trimmedSentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim() + (currentChunk.endsWith('.') ? '' : '.'));
    }

    return chunks.filter(chunk => chunk.length > 20);
  }

  async generateEmbeddings(texts) {
    try {
      const embeddings = [];
      
      // Process in batches to avoid rate limits
      const batchSize = 5;
      for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        
        const batchEmbeddings = await Promise.all(
          batch.map(async (text) => {
            try {
              const embedding = await hf.featureExtraction({
                model: 'sentence-transformers/all-MiniLM-L6-v2',
                inputs: text
              });
              
              // Ensure we have a flat array of numbers
              return Array.isArray(embedding[0]) ? embedding[0] : embedding;
            } catch (error) {
              console.error('Embedding generation error for text:', text.substring(0, 100));
              throw error;
            }
          })
        );
        
        embeddings.push(...batchEmbeddings);
        
        // Rate limiting delay
        if (i + batchSize < texts.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      return embeddings;
    } catch (error) {
      console.error('Batch embedding generation error:', error);
      throw new Error(`Failed to generate embeddings: ${error.message}`);
    }
  }

  async generateQueryEmbedding(query) {
    try {
      const embedding = await hf.featureExtraction({
        model: 'sentence-transformers/all-MiniLM-L6-v2',
        inputs: query
      });
      
      return Array.isArray(embedding[0]) ? embedding[0] : embedding;
    } catch (error) {
      console.error('Query embedding generation error:', error);
      throw new Error(`Failed to generate query embedding: ${error.message}`);
    }
  }
}