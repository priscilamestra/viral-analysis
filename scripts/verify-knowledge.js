// n8n Code node: evidence must come from successful tool results, not model claims.
const input = $input.first().json;
const steps = input.intermediateSteps;
if (!Array.isArray(steps)) throw new Error('KNOWLEDGE_UNVERIFIED: missing tool trace');
const documents = new Set();
const skills = new Set();
const lastErrors = new Map();
const allowed = new Set(['eyal-hooked', 'boothman-conexoes', 'mckee-story']);
function inspect(value, callback, depth = 0) {
  if (depth > 12 || value === null || value === undefined) return;
  if (typeof value === 'string') {
    let decoded;
    try { decoded = JSON.parse(value); } catch (_) { return; }
    inspect(decoded, callback, depth + 1);
    return;
  }
  if (Array.isArray(value)) { value.forEach(v => inspect(v, callback, depth + 1)); return; }
  if (typeof value === 'object') {
    callback(value);
    Object.values(value).forEach(v => inspect(v, callback, depth + 1));
  }
}
for (const step of steps) {
  let failed = false;
  if (step.action?.tool === 'buscar_diretrizes_conteudo') {
    inspect(step.observation, value => {
      if (value.error) failed = true;
      if (value.metadata?.Name) documents.add(value.metadata.Name);
    });
  }
  if (['buscar_diretrizes_conteudo','carregar_referencia_skill','carregar_skills_seletivas'].includes(step.action?.tool)) {
    inspect(step.observation, value => {
      if (value.error) failed = true;
      if (allowed.has(value.skill) && typeof value.content === 'string' && value.content.trim() && typeof value.id === 'string' && value.id.startsWith(value.skill + '/')) skills.add(value.skill);
    });
  }
  if (['buscar_diretrizes_conteudo','carregar_referencia_skill','carregar_skills_seletivas'].includes(step.action?.tool)) lastErrors.set(step.action.tool, failed);
}
if ([...lastErrors.values()].some(Boolean)) throw new Error('KNOWLEDGE_UNAVAILABLE: latest tool result failed');
if (!documents.has('DOC 1 - Guia Estratégico de Conteúdo Viral.md') || !documents.has('DOC 2 - Estrutura IHC.md')) throw new Error('KNOWLEDGE_UNVERIFIED: DOC 1 and DOC 2 required');
if (documents.has('DOC 3 - Conceitos virais dos livros.md')) throw new Error('KNOWLEDGE_UNVERIFIED: retired DOC 3 returned');
if (skills.size !== 3) throw new Error('KNOWLEDGE_UNVERIFIED: each private skill must be retrieved');
return [{json:input}];
