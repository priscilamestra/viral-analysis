-- Books and generated references must remain private; this schema contains no book text.
create table if not exists public.agent_skill_references (
  id text primary key,
  skill text not null,
  path text not null,
  content text not null,
  sha256 text not null,
  converter_version text not null,
  updated_at timestamptz not null default now(),
  unique (skill, path)
);
alter table public.agent_skill_references enable row level security;
revoke all on table public.agent_skill_references from public, anon, authenticated, service_role;
grant select on table public.agent_skill_references to service_role;

-- Add routing metadata without changing content, embeddings or match_documents.
update public.documents
set metadata = metadata || '{"knowledge_role":"methodology"}'::jsonb
where metadata->>'Name' in (
  'DOC 1 - Guia Estratégico de Conteúdo Viral.md',
  'DOC 2 - Estrutura IHC.md'
) and not metadata ? 'knowledge_role';

-- Protect against identical chunks inserted by concurrent loader runs.
-- This does not change or rebuild the vector index.
create unique index if not exists documents_methodology_chunk_unique
on public.documents ((metadata->>'Name'), md5(content))
where metadata->>'Name' in (
  'DOC 1 - Guia Estratégico de Conteúdo Viral.md',
  'DOC 2 - Estrutura IHC.md'
);
