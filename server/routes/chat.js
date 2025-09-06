import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config/supabase.js';
import { DocumentProcessor } from '../services/documentProcessor.js';
import { AIService } from '../services/aiService.js';

const router = express.Router();
const documentProcessor = new DocumentProcessor();
const aiService = new AIService();

router.post('/', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const chatSessionId = sessionId || uuidv4();
    console.log(`Processing chat message: "${message.substring(0, 50)}..."`);

    // Step 1: Generate embedding for the user query
    const queryEmbedding = await documentProcessor.generateQueryEmbedding(message);

    // Step 2: Perform semantic search to find relevant chunks
    const { data: relevantChunks, error: searchError } = await supabase.rpc(
      'match_document_chunks',
      {
        query_embedding: queryEmbedding,
        match_threshold: 0.1,
        match_count: 5
      }
    );

    if (searchError) {
      console.error('Semantic search error:', searchError);
      throw new Error('Failed to search document content');
    }

    // Step 3: Get recent chat history
    const { data: chatHistory } = await supabase
      .from('chat_messages')
      .select('role, content')
      .eq('session_id', chatSessionId)
      .order('created_at', { ascending: false })
      .limit(10);

    // Step 4: Generate AI response
    const aiResponse = await aiService.generateResponse(
      message, 
      relevantChunks || [], 
      (chatHistory || []).reverse()
    );

    // Step 5: Store the conversation
    const messagesToStore = [
      {
        id: uuidv4(),
        session_id: chatSessionId,
        role: 'user',
        content: message,
        created_at: new Date().toISOString()
      },
      {
        id: uuidv4(),
        session_id: chatSessionId,
        role: 'assistant',
        content: aiResponse,
        created_at: new Date().toISOString()
      }
    ];

    const { error: storeError } = await supabase
      .from('chat_messages')
      .insert(messagesToStore);

    if (storeError) {
      console.error('Chat storage error:', storeError);
      // Don't fail the request, just log the error
    }

    console.log(`Generated response for session ${chatSessionId}`);

    res.json({
      success: true,
      response: aiResponse,
      sessionId: chatSessionId,
      relevantChunks: relevantChunks?.length || 0
    });

  } catch (error) {
    console.error('Chat processing error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process chat message' 
    });
  }
});

// Get chat history
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const { data: messages, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error('Failed to fetch chat history');
    }

    res.json({ messages: messages || [] });
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;