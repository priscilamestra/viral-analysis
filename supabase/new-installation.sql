-- NEW, EMPTY INSTALLATIONS ONLY. Existing installations retain their schema.
create extension if not exists vector;
create table public.documents (
  id bigserial primary key,
  content text,
  metadata jsonb,
  embedding vector(3072)
);
alter table public.documents enable row level security;
create function public.match_documents(
  query_embedding vector(3072), match_count integer default 8, filter jsonb default '{}'
) returns table(id bigint,content text,metadata jsonb,similarity double precision)
language sql stable set search_path = public, pg_temp as $$
  select d.id,d.content,d.metadata,1-(d.embedding <=> query_embedding) as similarity
  from public.documents d
  where d.metadata @> filter
    and d.metadata->>'embedding_model' = 'gemini-embedding-2'
    and d.metadata->>'Name' in ('DOC 1 - Guia Estratégico de Conteúdo Viral.md','DOC 2 - Estrutura IHC.md')
  order by d.embedding <=> query_embedding
  limit match_count;
$$;
revoke all on public.documents from public,anon,authenticated;
revoke all on sequence public.documents_id_seq from public,anon,authenticated;
revoke all on function public.match_documents(vector,integer,jsonb) from public,anon,authenticated;
grant all on public.documents to service_role;
grant usage,select on sequence public.documents_id_seq to service_role;
grant execute on function public.match_documents(vector,integer,jsonb) to service_role;
