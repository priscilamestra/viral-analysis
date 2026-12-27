const input = $input.first().json;
const files = {
  eyal_path: {skill:'eyal-hooked',chapters:8},
  boothman_path: {skill:'boothman-conexoes',chapters:4},
  mckee_path: {skill:'mckee-story',chapters:4},
};
const query = String(input.query || '').trim();
if (!query || query.length>600 || /https?:\/\/|[\w.+-]+@[\w.-]+|\b\d{6,}\b/.test(query)) throw new Error('INVALID_RAG_QUERY: use generic concepts only');
const result = {};
for (const [field, spec] of Object.entries(files)) {
  const raw = String(input[field] || '').trim();
  let path = raw.startsWith(spec.skill+'/') ? raw.slice(spec.skill.length+1) : raw;
  if (/^ch\d{2}(?:-referencia\.md)?$/.test(path)) path = 'chapters/'+path;
  if (/^chapters\/ch\d{2}$/.test(path)) path += '-referencia.md';
  const chapter = path.match(/^chapters\/ch(\d{2})-referencia\.md$/);
  const support = ['SKILL.md','glossary.md','patterns.md','cheatsheet.md'].includes(path);
  if (!support && (!chapter || Number(chapter[1]) < 1 || Number(chapter[1]) > spec.chapters)) throw new Error('INVALID_SKILL_PATH: '+field);
  result[field] = spec.skill+'/'+path;
}
return [{json:result}];
