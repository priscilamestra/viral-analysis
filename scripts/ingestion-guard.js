// n8n Code node: run once for all items, after Drive search.
// The preceding metadata read must complete successfully; API failures stop ingestion.
const allowed = new Set([
  'DOC 1 - Guia Estratégico de Conteúdo Viral.md',
  'DOC 2 - Estrutura IHC.md',
]);
const indexed = new Set(
  $('Ler metadados indexados').all()
    .map(item => item.json.metadata?.Name)
    .filter(Boolean),
);
const seen = new Set();
return $input.all().filter(item => {
  const name = item.json.name;
  if (!allowed.has(name) || indexed.has(name) || seen.has(name)) return false;
  seen.add(name);
  return true;
});
