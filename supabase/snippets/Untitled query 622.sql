
create extension if not exists vector;


create table if not exists hel_documents (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  source_url text,
  metadata jsonb default '{}'::jsonb,
  embedding vector(768)
);


create or replace function match_hel_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  content text,
  source_url text,
  similarity float
)
language sql stable
as $$
  select
    hel_documents.id,
    hel_documents.content,
    hel_documents.source_url,
    1 - (hel_documents.embedding <=> query_embedding) as similarity
  from hel_documents
  where 1 - (hel_documents.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
$$;