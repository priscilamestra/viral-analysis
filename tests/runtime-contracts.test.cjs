const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const run = (file, context) => vm.runInNewContext(`(function(){${fs.readFileSync(path.join(root, 'scripts', file), 'utf8')}})()`, context);
const valid = { hook: 'Abertura real', trigger: 'curiosity gap', comment_temperature: '2/3 - MORNO (identificação)', why_it_worked: 'Evidência e limites. '.repeat(60), summary_adaptation: 'Aplicação ao novo nicho. '.repeat(25), adaptation: 'GANCHO ADAPTADO: Abertura.\nDESENVOLVIMENTO: '+ 'Exemplo hipotético e ação concreta. '.repeat(50)+'\nINSIGHT CENTRAL / PONTO DE VIRADA: Mudança.\nCTA: Teste a ação ensinada.' };
test('parser accepts structured output and JSON strings with exactly the six fields', () => {
  for (const output of [valid, JSON.stringify(valid), '```json\n'+JSON.stringify(valid)+'\n```']) {
    const result = run('parse-analysis.js', {$input:{first:()=>({json:{output}})}});
    assert.equal(JSON.stringify(result[0].json), JSON.stringify(valid));
  }
});
test('parser stops malformed or incomplete analyses before document creation', () => {
  for (const output of [null, 'invalid json', {...valid,adaptation:''}, {...valid,trigger:'invented'}, {...valid,comment_temperature:'5/5 ENGAGED'}]) {
    assert.throws(()=>run('parse-analysis.js',{$input:{first:()=>({json:{output}})}}));
  }
});
test('ingestion allows only DOC 1/2, rejects DOC 3, existing files and duplicate Drive names', () => {
  const names=['DOC 1 - Guia Estratégico de Conteúdo Viral.md','DOC 2 - Estrutura IHC.md','DOC 3 - Conceitos virais dos livros.md'];
  const input=[...names,names[0],'unrelated.md'].map((name,i)=>({json:{name,id:String(i)}}));
  const result=run('ingestion-guard.js',{$input:{all:()=>input},$:()=>({all:()=>[{json:{metadata:{Name:names[1]}}}]})});
  assert.equal(result.length,1); assert.equal(result[0].json.name,names[0]);
});
test('ingestion supports an empty index without allowing unrelated files', () => {
  const input=[{json:{name:'DOC 2 - Estrutura IHC.md'}},{json:{name:'DOC 3 - Conceitos virais dos livros.md'}}];
  const result=run('ingestion-guard.js',{$input:{all:()=>input},$:()=>({all:()=>[{json:{}}]})});
  assert.equal(result.length,1); assert.equal(result[0].json.name,input[0].json.name);
});
test('knowledge guard rejects upstream quota errors and missing references', () => {
  const quota={intermediateSteps:[{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify([{error:'429 insufficient quota'}])}]};
  assert.throws(()=>run('verify-knowledge.js',{$input:{first:()=>({json:quota})}}));
  assert.throws(()=>run('verify-knowledge.js',{$input:{first:()=>({json:{output:valid}})}}));
});
test('knowledge guard verifies returned sources and all three skill contents', () => {
  const trace=[{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify([1,2].map(n=>({content:'methodology',metadata:{Name:n===1?'DOC 1 - Guia Estratégico de Conteúdo Viral.md':'DOC 2 - Estrutura IHC.md'}})))}];
  for(const skill of ['eyal-hooked','boothman-conexoes','mckee-story']) trace.push({action:{tool:'carregar_referencia_skill'},observation:JSON.stringify([{id:skill+'/chapters/ch01.md',skill,content:'Reference fixture'}])});
  const input={output:valid,intermediateSteps:trace};
  const result=run('verify-knowledge.js',{$input:{first:()=>({json:input})}});
  assert.equal(result.length,1);
  assert.equal(result[0].json.output.hook,valid.hook);
  const insufficient={...input,intermediateSteps:trace.slice(0,-1)};
  assert.throws(()=>run('verify-knowledge.js',{$input:{first:()=>({json:insufficient})}}));
  const failed={...input,intermediateSteps:[...trace,{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify([{error:'quota exhausted'}])}]};
  assert.throws(()=>run('verify-knowledge.js',{$input:{first:()=>({json:failed})}}));
});

test('quality gate rejects short scripts, incorrect IHC and invented comment evidence', () => {
  const source={'Transcript ':'Abertura real do vídeo.',Comments:''};
  for (const output of [valid,{...valid,comment_temperature:'0/3 - SEM DADOS',adaptation:'Roteiro curto'}, {...valid,comment_temperature:'0/3 - SEM DADOS',why_it_worked:'IHC (Introdução, Hook, Conteúdo). '+valid.why_it_worked}]) {
    assert.throws(()=>run('parse-analysis.js',{$input:{first:()=>({json:{output}})},$:()=>({first:()=>({json:source})})}));
  }
  const result=run('parse-analysis.js',{$input:{first:()=>({json:{output:{...valid,comment_temperature:'0/3 - SEM DADOS'}}})},$:()=>({first:()=>({json:source})})});
  assert.equal(result[0].json.comment_temperature,'0/3 - SEM DADOS');
});

test('hybrid tool evidence satisfies both methodology and three private skill requirements', () => {
  const observation={methodology:[1,2].map(n=>({pageContent:'methodology',metadata:{Name:n===1?'DOC 1 - Guia Estratégico de Conteúdo Viral.md':'DOC 2 - Estrutura IHC.md'}})),skills:['eyal-hooked','boothman-conexoes','mckee-story'].map(skill=>({id:skill+'/SKILL.md',skill,content:'Operational excerpt'}))};
  const input={output:valid,intermediateSteps:[{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify(observation)}]};
  assert.equal(run('verify-knowledge.js',{$input:{first:()=>({json:input})}}).length,1);
  observation.skills.pop();
  input.intermediateSteps[0].observation=JSON.stringify(observation);
  assert.throws(()=>run('verify-knowledge.js',{$input:{first:()=>({json:input})}}));
});

test('parser accepts the native chain wrappers without losing any of the six fields', () => {
  for (const input of [{text:valid},{response:valid},valid]) {
    const result=run('parse-analysis.js',{$input:{first:()=>({json:input})}});
    assert.equal(JSON.stringify(result[0].json),JSON.stringify(valid));
  }
});

test('knowledge verification accepts a recovered tool error only after complete valid sources return', () => {
  const source={methodology:[1,2].map(n=>({metadata:{Name:n===1?'DOC 1 - Guia Estratégico de Conteúdo Viral.md':'DOC 2 - Estrutura IHC.md'}})),skills:['eyal-hooked','boothman-conexoes','mckee-story'].map(skill=>({id:skill+'/SKILL.md',skill,content:'Fixture'}))};
  const input={intermediateSteps:[{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify({error:'INVALID_SKILL_PATH'})},{action:{tool:'buscar_diretrizes_conteudo'},observation:JSON.stringify(source)}]};
  assert.equal(run('verify-knowledge.js',{$input:{first:()=>({json:input})}}).length,1);
});

test('parser removes duplicated quote escapes introduced by the structure step', () => {
  const output={...valid,adaptation:'GANCHO ADAPTADO: \\"Uma ação concreta\\".\n'+valid.adaptation};
  const result=run('parse-analysis.js',{$input:{first:()=>({json:{text:output}})}});
  assert.equal(result[0].json.adaptation.includes('\\"'),false);
  assert.equal(result[0].json.adaptation.includes('"Uma ação concreta"'),true);
});
