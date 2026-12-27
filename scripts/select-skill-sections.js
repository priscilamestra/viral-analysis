if($input.all().length!==3) throw new Error('SKILL_REFERENCES_INCOMPLETE');
const query=String($('Receber referencias selecionadas').first().json.query||'').toLowerCase();
return $input.all().map(({json:r})=>{
 const core=r.content.match(/## Core Idea\s+([\s\S]*?)(?=\n## |$)/)?.[1]?.trim()||'';
 const frameworkSection=r.content.match(/## Frameworks Introduced\s+([\s\S]*?)(?=\n## |$)/)?.[1]||r.content.match(/## Core Frameworks & Mental Models\s+([\s\S]*?)(?=\n## |$)/)?.[1]||'';
 const blocks=frameworkSection.split(/(?=^- \*\*)/m).filter(x=>x.trim());
 const words=query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z]+/).filter(w=>w.length>4);
 const score=b=>words.reduce((n,w)=>n+(b.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(w)?1:0),0);
 const ranked=blocks.map((b,i)=>({b,i,s:score(b)})).sort((a,b)=>b.s-a.s||a.i-b.i);
 const chosen=ranked[0]?.b||r.content.slice(0,600);
 const content=('# '+r.skill+' — '+r.path+'\n\nCore Idea: '+core+'\n\nFramework selecionado:\n'+chosen).slice(0,900);
 return {json:{id:r.id,skill:r.skill,path:r.path,content}};
});