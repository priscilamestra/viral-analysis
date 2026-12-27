-- Existing installations: prepare beside the active corpus. Never mix embedding models.
-- Reindex ONLY approved DOC1/DOC2 with models/gemini-embedding-2, native 3072 dimensions.
create table public.documents_gemini_stage (
  id bigserial primary key,
  content text not null,
  metadata jsonb not null,
  embedding vector(3072)
);
alter table public.documents_gemini_stage enable row level security;
revoke all on public.documents_gemini_stage from public, anon, authenticated;
revoke all on sequence public.documents_gemini_stage_id_seq from public, anon, authenticated;
grant all on public.documents_gemini_stage to service_role;
grant usage,select on sequence public.documents_gemini_stage_id_seq to service_role;
create unique index documents_gemini_stage_chunk_unique
on public.documents_gemini_stage ((metadata->>'Name'),md5(content));
create function public.match_documents_gemini_stage(
  query_embedding vector(3072),match_count integer default 8,filter jsonb default '{}'
) returns table(id bigint,content text,metadata jsonb,similarity double precision)
language sql stable set search_path=public,pg_temp as $$
  select d.id,d.content,d.metadata,1-(d.embedding <=> query_embedding)
  from public.documents_gemini_stage d
  where d.metadata @> filter and d.metadata->>'embedding_model'='gemini-embedding-2'
    and d.metadata->>'Name' in ('DOC 1 - Guia Estratégico de Conteúdo Viral.md','DOC 2 - Estrutura IHC.md')
  order by d.embedding <=> query_embedding limit match_count;
$$;
revoke all on function public.match_documents_gemini_stage(vector,integer,jsonb) from public,anon,authenticated;
grant execute on function public.match_documents_gemini_stage(vector,integer,jsonb) to service_role;

-- Do not cut over automatically: verify exact content preservation, dimensions,
-- representative ranked retrieval, skill loading and actual generated analysis first.
-- The deployment-specific transactional rename and rollback record remain private.
