// n8n Code node: reject incomplete analyses before creating a document.
const input = $input.first().json;
let result = input.output ?? input.text ?? input.response ?? input.message?.content ?? input.choices?.[0]?.message?.content ?? input;
if (typeof result === 'string') {
  result = JSON.parse(result.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());
}
const fields = ['hook', 'trigger', 'comment_temperature', 'why_it_worked', 'summary_adaptation', 'adaptation'];
if (!result || typeof result !== 'object' || Array.isArray(result)) {
  throw new Error('AI_OUTPUT_INVALID: expected a structured object');
}
for (const field of fields) {
  if (typeof result[field] !== 'string' || !result[field].trim()) {
    throw new Error(`AI_OUTPUT_INVALID: missing or invalid field ${field}`);
  }
}
const triggers = new Set(['curiosity gap', 'controversial', 'negative hook', 'open loop', 'pattern break']);
const stripMarkdown = text => text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/^#{1,6}\s+/gm, '').replace(/\\n/g, '\n').replace(/\\"/g, '"');
for (const field of fields) result[field] = stripMarkdown(result[field]);
if (!triggers.has(result.trigger)) throw new Error('AI_OUTPUT_INVALID: unknown trigger');
if (!/^(?:1\/3\s*[-—]\s*FRIO\b|2\/3\s*[-—]\s*MORNO\b|3\/3\s*[-—]\s*QUENTE\b|0\/3\s*[-—]\s*SEM DADOS\b)/.test(result.comment_temperature)) {
  throw new Error('AI_OUTPUT_INVALID: invalid comment temperature');
}
for (const [field, minimum] of [['why_it_worked',1000],['summary_adaptation',500],['adaptation',1500]]) {
  if (result[field].length <= minimum) throw new Error(`AI_OUTPUT_INVALID: ${field} below minimum length`);
}
for (const section of ['GANCHO ADAPTADO','DESENVOLVIMENTO','INSIGHT CENTRAL / PONTO DE VIRADA','CTA']) {
  if (!result.adaptation.includes(section)) throw new Error('AI_OUTPUT_INVALID: missing script section '+section);
}
if (/IHC.{0,60}Introdução.{0,30}Hook/i.test(result.why_it_worked)) {
  throw new Error('AI_OUTPUT_INVALID: IHC must mean Identificação, História e Conteúdo');
}
if (/(?:alta retenção|alcançou.{0,30}retenção)/i.test(result.why_it_worked)) {
  throw new Error('AI_OUTPUT_INVALID: retention was not measured');
}
if (typeof $ === 'function') {
  const source = $('INPUT DOS DADOS [FORMS]').first().json;
  const transcript = String(source['Transcript '] || '').trim();
  if (!transcript.startsWith(result.hook.trim())) throw new Error('AI_OUTPUT_INVALID: hook is not a literal opening');
  const comments = String(source.Comments || '').trim();
  const absent = !comments || /^(?:N\/A|sem dados|sem comentários)$/i.test(comments);
  if (absent !== result.comment_temperature.startsWith('0/3')) throw new Error('AI_OUTPUT_INVALID: comment evidence mismatch');
  if (!absent && result.comment_temperature.length <= 220) throw new Error('AI_OUTPUT_INVALID: comment justification too short');
  result.adaptation = 'Roteiro proposto — exemplo hipotético.\n\n' + result.adaptation;
}
return [{ json: Object.fromEntries(fields.map(field => [field, result[field]])) }];
