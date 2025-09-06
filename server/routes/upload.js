import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config/supabase.js';
import { DocumentProcessor } from '../services/documentProcessor.js';
import { AIService } from '../services/aiService.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Only PDF, TXT, and DOCX files are allowed.'));
    }
  }
});

const documentProcessor = new DocumentProcessor();
const aiService = new AIService();

router.post('/', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, buffer, mimetype, size } = req.file;
    const documentId = uuidv4();

    console.log(`Processing upload: ${originalname} (${mimetype}, ${size} bytes)`);

    // Step 1: Extract text from document
    const extractedText = await documentProcessor.extractText(buffer, mimetype);
    
    if (!extractedText || extractedText.trim().length < 50) {
      return res.status(400).json({ 
        error: 'Document appears to be empty or too short to process' 
      });
    }

    // Step 2: Generate document summary
    const summary = await aiService.summarizeDocument(extractedText);

    // Step 3: Chunk the text
    const chunks = documentProcessor.chunkText(extractedText);
    console.log(`Generated ${chunks.length} chunks from document`);

    if (chunks.length === 0) {
      return res.status(400).json({ 
        error: 'Unable to process document content into meaningful chunks' 
      });
    }

    // Step 4: Generate embeddings for chunks
    console.log('Generating embeddings...');
    const embeddings = await documentProcessor.generateEmbeddings(chunks);

    // Step 5: Store document metadata
    const { error: docError } = await supabase
      .from('documents')
      .insert({
        id: documentId,
        filename: originalname,
        content_type: mimetype,
        file_size: size,
        summary: summary,
        chunk_count: chunks.length,
        created_at: new Date().toISOString()
      });

    if (docError) {
      console.error('Document storage error:', docError);
      throw new Error('Failed to store document metadata');
    }

    // Step 6: Store chunks with embeddings
    const chunkData = chunks.map((chunk, index) => ({
      id: uuidv4(),
      document_id: documentId,
      content: chunk,
      chunk_index: index,
      embedding: embeddings[index]
    }));

    const { error: chunkError } = await supabase
      .from('document_chunks')
      .insert(chunkData);

    if (chunkError) {
      console.error('Chunk storage error:', chunkError);
      // Clean up document if chunks failed to store
      await supabase.from('documents').delete().eq('id', documentId);
      throw new Error('Failed to store document chunks');
    }

    console.log(`Successfully processed document ${originalname}`);

    res.json({
      success: true,
      document: {
        id: documentId,
        filename: originalname,
        summary: summary,
        chunkCount: chunks.length,
        createdAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Upload processing error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process document upload' 
    });
  }
});

export default router;