/*
  # AI Document Chat Database Schema

  1. New Tables
    - `documents`
      - `id` (uuid, primary key)
      - `filename` (text, document name)
      - `content_type` (text, MIME type)
      - `file_size` (bigint, file size in bytes)
      - `summary` (text, AI-generated summary)
      - `chunk_count` (integer, number of text chunks)
      - `created_at` (timestamptz, upload timestamp)
    
    - `document_chunks`
      - `id` (uuid, primary key)
      - `document_id` (uuid, foreign key to documents)
      - `content` (text, chunk text content)
      - `chunk_index` (integer, order of chunk in document)
      - `embedding` (vector, text embedding for semantic search)
      - `created_at` (timestamptz, creation timestamp)
    
    - `chat_messages`
      - `id` (uuid, primary key)
      - `session_id` (uuid, chat session identifier)
      - `role` (text, 'user' or 'assistant')
      - `content` (text, message content)
      - `created_at` (timestamptz, message timestamp)

  2. Extensions
    - Enable pgvector extension for vector similarity search

  3. Security
    - Enable RLS on all tables
    - Add policies for public access (no authentication required for demo)

  4. Functions
    - Vector similarity search function for semantic document retrieval
*/

-- Enable the pgvector extension for vector operations
CREATE EXTENSION IF NOT EXISTS vector;

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  content_type text NOT NULL,
  file_size bigint NOT NULL DEFAULT 0,
  summary text DEFAULT '',
  chunk_count integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Document chunks with embeddings
CREATE TABLE IF NOT EXISTS document_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content text NOT NULL,
  chunk_index integer NOT NULL DEFAULT 0,
  embedding vector(384), -- all-MiniLM-L6-v2 produces 384-dimensional embeddings
  created_at timestamptz DEFAULT now()
);

-- Chat messages for conversation history
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id ON document_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding ON document_chunks USING ivfflat (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);

-- Enable Row Level Security
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purposes - no authentication)
CREATE POLICY "Public access to documents" ON documents FOR ALL USING (true);
CREATE POLICY "Public access to document_chunks" ON document_chunks FOR ALL USING (true);
CREATE POLICY "Public access to chat_messages" ON chat_messages FOR ALL USING (true);

-- Function for semantic search using cosine similarity
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(384),
  match_threshold float DEFAULT 0.1,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  chunk_index int,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    dc.chunk_index,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM document_chunks dc
  WHERE dc.embedding IS NOT NULL
    AND 1 - (dc.embedding <=> query_embedding) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;