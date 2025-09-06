import express from 'express';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// Get all documents
router.get('/', async (req, res) => {
  try {
    const { data: documents, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error('Failed to fetch documents');
    }

    res.json({ documents: documents || [] });
  } catch (error) {
    console.error('Documents fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a document
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Delete chunks first (foreign key constraint)
    const { error: chunksError } = await supabase
      .from('document_chunks')
      .delete()
      .eq('document_id', id);

    if (chunksError) {
      throw new Error('Failed to delete document chunks');
    }

    // Delete the document
    const { error: docError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (docError) {
      throw new Error('Failed to delete document');
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Document deletion error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;