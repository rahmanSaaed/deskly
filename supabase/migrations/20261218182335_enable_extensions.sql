-- Extensions used across the app.
-- pgvector stores embeddings for the AI search and the knowledge base.
create extension if not exists vector with schema extensions;
