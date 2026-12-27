'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const site = 'https://ziontechgroup.com';
const roi = site + '/roi-calculator/';
const llm = site + '/llm-cost-optimizer/';
const copies = JSON.parse(fs.readFileSync('_data/roi.json','utf8'));
const locales = [
  ['en','en','','','LLM Cost Optimizer','Related resources'],
  ['pt','pt-BR','pt/','index-pt-br.html','Comparador de custos de LLM','Recursos relacionados (demais links em inglês)'],
  ['es','es','es/','index-es.html','Comparador de costes de LLM','Recursos relacionados (otros enlaces en inglés)'],
  ['fr','fr','fr/','index-fr.html','Comparateur des coûts de LLM','Ressources associées (autres liens en anglais)'],
  ['de','de','de/','index-de.html','LLM-Kostenvergleich','Verwandte Ressourcen (weitere Links auf Englisch)'],
];
const template = fs.readFileSync('_layouts/roi.html','utf8');
for (const [locale,lang,folder,,label,heading] of locales) {
  const original = fs.readFileSync(path.join(folder,'index.html'),'utf8');
  assert.equal(original, '---\nlayout: roi\nlocale: '+locale+'\nlang: '+lang+'\n---\n');
  assert.equal(copies[locale].nav[5],heading);
  if(locale==='en') assert.equal(copies[locale].llmRelated,undefined);
  else assert.equal(copies[locale].llmRelated,label);
}
const english = '<a href="'+llm+'">LLM Cost Optimizer</a>';
const localized = '<a href="'+llm+'index-{{ page.lang | downcase }}.html" lang="{{ page.lang }}" hreflang="{{ page.lang }}">{{ c.llmRelated | escape }}</a>';
assert.equal(template.split("{% if page.locale == 'en' %}"+english+'{% else %}'+localized+'{% endif %}').length,2);
console.log('PASS five source locale contracts; exact English anchor and native Liquid route.');
if(process.argv.includes('--source-only')) process.exit(0);
const dir = process.argv[2] || '_site';
const other = [
  [site+'/','Zion Tech Group'],
  [site+'/prompt-forge/','AI Prompt Forge'],
  [site+'/incident-runbook/','AI Incident Runbook Generator'],
  [site+'/rag-evaluator/','RAG Evaluator'],
  ['https://orchestrator.ziontechgroup.com','AI Agent Orchestrator'],
  ['https://compliance.ziontechgroup.com','AI Compliance Auditor'],
  ['https://synthdata.ziontechgroup.com','Synthetic Data Studio'],
  ['https://edge-ai.ziontechgroup.com','Edge AI Platform'],
  ['https://quantum.ziontechgroup.com','Quantum Readiness'],
  [site+'/configurator/','Configurator'],
  [site+'/zion-ai-quote-builder/','AI Quote Builder'],
  [site+'/zion-ai-ticket-triage/','AI Ticket Triage'],
  [site+'/zion-ai-spare-parts-matcher/','Spare Parts Matcher'],
  [site+'/zion-ai-field-dispatch-optimizer/','Field Dispatch Optimizer'],
  [site+'/zion-ai-rma-tracker/','RMA Tracker'],
  [site+'/zion-ai-agent-marketplace/','Agent Marketplace'],
];
for (const [locale,lang,folder,suffix,label,heading] of locales) {
  const html=fs.readFileSync(path.join(dir,folder,'index.html'),'utf8');
  assert.ok(html.includes('<html lang="'+lang+'">'),lang);
  assert.ok(html.includes('<link rel="canonical" href="'+roi+folder+'">'),lang);
  const list=html.match(/<section><h2>([^<]+)<\/h2><ul>(.*?)<\/ul><\/section>/s);
  assert.ok(list,lang);
  const actual=[...list[2].matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)].map(([,href,attrs,label])=>[href,attrs,label]);
  const expected=other.map(([href,label])=>[href,'',label]);
  expected.splice(3,0,[llm+suffix,locale==='en'?'':' lang="'+lang+'" hreflang="'+lang+'"',label]);
  assert.deepEqual(actual,expected,lang);
  assert.equal(list[1],heading,lang);
  assert.equal(actual.length,17,lang);
  const form=html.match(/<form id="roi-form"([^>]*)>(.*?)<\/form>/s);
  assert.ok(form,lang);
  assert.doesNotMatch(form[1],/\b(?:action|method)=/,lang);
  const input=[...form[2].matchAll(/<input id="([^"]+)" name="([^"]+)" type="number" min="0"( max="100")? step="any" required value="([^"]+)">/g)].map(([,id,name,max,value])=>[id,name,!!max,value]);
  assert.deepEqual(input,[['h','h',false,'40'],['c','c',false,'65'],['a','a',true,'60'],['i','i',false,'50000'],['r','r',false,'12000']],lang);
  assert.equal((form[2].match(/<button type="submit">/g)||[]).length,1,lang);
  assert.ok(html.includes('<section id="roi-result" class="card" aria-live="polite" hidden>'),lang);
  assert.ok(html.includes('<p id="roi-privacy">'),lang);
  console.log('PASS rendered '+lang+': 17 links, native LLM destination, canonical and unchanged calculator controls.');
}
