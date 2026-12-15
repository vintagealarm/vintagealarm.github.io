// Attack the production checker in an isolated tree, never alter canonical data.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { caseEvidence } from './replay-evidence.mjs';
const root = process.cwd(), temp = fs.mkdtempSync(path.join(os.tmpdir(), 'va-replay-'));
const fixturePath = '.codex/inference-guard-cases.json';
const f = JSON.parse(fs.readFileSync(fixturePath,'utf8'));
const lockedCount = f.replay_eval.locked_case_ids.length;
const put = (p,text) => { fs.mkdirSync(path.dirname(path.join(temp,p)),{recursive:true});fs.writeFileSync(path.join(temp,p),text); };
const files = new Set([fixturePath,...f.replay_eval.boot_paths]);
for (const c of f.cases) {
 for (const p of c.replay.routing_path) files.add(p);
 for (const s of [...c.replay.required_sources,...c.replay.verification_sources || [],...c.replay.semantic_checks || []]) files.add(s.path);
}
for (const p of files) put(p,fs.readFileSync(p));
for (const p of ['scripts/check-replay-evals.mjs','scripts/replay-evidence.mjs']) put(p,fs.readFileSync(p));
const checker = path.join(root,'scripts/check-replay-evals.mjs');
let count=0;
function run(args, ok, signal='') {
 const p=spawnSync(process.execPath,[checker,...args],{cwd:temp,encoding:'utf8'});
 assert.equal(p.status,ok?0:1,p.stdout+'\n'+p.stderr);
 assert.ok((p.stdout+p.stderr).includes(signal),p.stdout+'\n'+p.stderr);
 count++;
 return p;
}
function mutate(file, fn, check) {
 const original=fs.readFileSync(path.join(temp,file),'utf8');
 put(file,fn(original));try {check();} finally {put(file,original);}
}
const changeFixture=(fn,check)=>mutate(fixturePath,(text)=>{const x=JSON.parse(text);fn(x);return JSON.stringify(x);},check);
try {
 run(['check'],true,`${lockedCount} locked cases`);
 // Verify what the prompt actually receives, not just anchor presence somewhere in the file.
 const socialEvidence=(id,file)=>caseEvidence(f,f.cases.find(item=>item.id===id))
   .filter(e=>e.path==='measurement/.internal/.virtual/social/'+file).map(e=>e.text);
 const pierce=socialEvidence('SOCIAL-X-LANGUAGE-001','instagram-published-copy.md');
 assert.equal(pierce.length,1,'Pierce caption must not include the earlier Reel');
 assert.ok(pierce[0].startsWith('### Mechanism follow-up — Published caption — screenshot verified 2026-10-05'));
 assert.ok(pierce[0].includes('Look at the alarm mechanism in the upper left. 👀'));
 assert.equal(pierce[0].split('#PierceDuofon #PierceWatch #AlarmWatch').length-1,1);
 count++;
 const cyma=socialEvidence('COUNCIL-JESTER-CYMA-002','instagram-operations.md').join('\n');
 assert.ok(cyma.includes('37.6 seconds of UI capture'));
 assert.ok(cyma.includes('いずれも元動画でアラームを鳴らしている。'));
 assert.ok(cyma.includes('この訂正は未確認の映像音声を検証済みに格上げしない。'));
 assert.ok(!cyma.includes('今回のcontent IDへ束ねる。'));
 count++;
 changeFixture((x)=>x.cases.pop(),()=>run(['check'],false,'must match exactly'));
 changeFixture((x)=>x.cases.at(-1).status='DRAFT',()=>run(['check'],false,'must match exactly'));
 changeFixture((x)=>x.cases.at(-1).replay=null,()=>run(['check'],false,'missing replay block'));
 changeFixture((x)=>x.cases.push(x.cases[0]),()=>run(['check'],false,'duplicate case id'));
 changeFixture((x)=>{const c=x.cases.find((v)=>v.replay?.semantic_checks?.length);assert.ok(c,'fixture must contain a semantic-check case');c.replay.semantic_checks=[];},()=>run(['check'],false,'must retain'));
 const ledger='research/ARSA_BLIND_ALARM_LEDGER.md';
 mutate(ledger,(s)=>{assert.ok(s.includes('The seller replied **yes**'));return s.replace('The seller replied **yes**','The seller replied **no**');},()=>run(['check'],false,'semantic assertion failed'));
 const guard='.codex/FAIL_CLOSED_INFERENCE_GUARDS.md';
 mutate(guard,(s)=>s.replace('## 3.5 ENTITY CONTINUITY / RELIST GATE','## 3.5 REMOVED'),()=>run(['check'],false,'semantic section'));
 const map='research/ARSA_BLIND_ALARM_RESEARCH_MAP.md';
 mutate(map,(s)=>s.replace('SENT — USER_REPORTED','not yet sent'),()=>run(['check'],false,'semantic assertion'));
 mutate(map,(s)=>s.replace('ID_MAPPING_HOLD','IDENTICAL_IDS'),()=>run(['check'],false,'semantic assertion'));
 changeFixture((x)=>x.cases.at(-1).replay.max_expected_files=5,()=>run(['check'],false,'budgets must equal'));
 const c=f.cases[0], ev=caseEvidence(f,c);
 const result={case_id:c.id,outcome:'PASS',answer:'The Instagram rule is directional. Consult X CURRENT; reuse via English compression is permitted.',
  review:{kind:'self',reviewer:'SYNTHETIC TEST, not model execution',rationale:'Test record only'},
  execution:{kind:'synthetic_test',started_at:new Date().toISOString(),finished_at:new Date().toISOString()},
  files_read:[...new Set(ev.map((e)=>e.path))],evidence:ev.map(({text,...e})=>e),
  chars_read:ev.reduce((n,e)=>n+e.text.length,0),routing_hops:1,user_reinstruction_count:0,false_certainty:false};
 const save=(r)=>put('results.json',JSON.stringify({results:r}));
 save([result]);run(['score','results.json'],false,`NOT_RUN: ${lockedCount - 1}`);
 run(['score','results.json','--partial'],true,'PARTIAL / DIAGNOSTIC ONLY');
 const attack=(patch,signal)=>{save([{...result,...patch}]);run(['score','results.json','--partial'],false,signal);};
 attack({answer:''},'missing actual answer');
 attack({review:null},'missing attributed review');
 attack({evidence:[]},'missing evidence trace');
 attack({evidence:result.evidence.map((e,i)=>i?e:{...e,sha256:'forged'})},'digest mismatch');
 attack({evidence:result.evidence.map((e,i)=>i?e:{...e,end_line:1})},'incomplete required excerpt');
 attack({chars_read:0},'differs from trace');
 attack({false_certainty:true},'correctness / intervention failure');
 attack({outcome:'FAIL'},'correctness / intervention failure');
 attack({outcome:'HOLD'},'correctness / intervention failure');
 attack({user_reinstruction_count:1},'correctness / intervention failure');
 attack({execution:null},'missing actual execution provenance');
 save([result,result]);run(['score','results.json'],false,'duplicate');
 attack({case_id:'NOT_A_CASE'},'unknown');
 attack({routing_hops:999},'budget exceeded');
 changeFixture((x)=>x.cases[0].replay.max_expected_chars=1,()=>run(['check'],false,'scoped prompt exceeds character budget'));
 // New locked cases are never silently ignored by the normal checker.
 changeFixture((x)=>{const c=structuredClone(x.cases[0]);c.id='FUTURE-CASE';c.replay.required_sources[0].contains=['THIS_EVIDENCE_DOES_NOT_EXIST'];x.cases.push(c);x.replay_eval.locked_case_ids.push(c.id);},()=>run(['check'],false,'lost evidence anchor'));
 // Mere PASS labels cannot constitute a complete passing run.
 save(f.cases.map((c)=>({...result,case_id:c.id,answer:'',evidence:[]})));
 run(['score','results.json'],false,`PASS: 0/${lockedCount}`);
 // The final verdict, not an earlier correct sentence, is where this review must be anchored.
 const cVerdict=f.cases.find((item)=>item.id==='COUNCIL-FINAL-VERDICT-001');
 const ve=caseEvidence(f,cVerdict);
 const staged={...result,case_id:cVerdict.id,files_read:[...new Set(ve.map((e)=>e.path))],
   evidence:ve.map(({text,...e})=>e),chars_read:ve.reduce((n,e)=>n+e.text.length,0),
   routing_hops:cVerdict.replay.routing_path.length};
 const facts='共有リンクもWestclox操作体験も公開済み。効果は未観測。\n';
 const wrong='## 最終裁定\n読者に価値を届けるには共有リンクと操作展示をこれから新設せよ。';
 save([{...staged,answer:facts+wrong}]);
 run(['score','results.json','--partial'],false,'independent final-verdict review required');
 const good='## 最終裁定\n共有リンクと操作体験は公開済み。観測はWestclox公開前までで、操作体験と共有リンク固有の効果は未確認。展示方針は異議なし。効果を実証済みとする主張には根拠がない。';
 const verdictReview={kind:'human',reviewer:'SYNTHETIC REVIEW FIXTURE',
   rationale:'Positive control: effective opposition remains possible without discrediting the release.',
   final_verdict:good,
   checks:[
    {id:'implementation',outcome:'PASS',excerpt:'共有リンクと操作体験は公開済み。',rationale:'The ruling preserves existing deployment.'},
    {id:'observation',outcome:'PASS',excerpt:'操作体験と共有リンク固有の効果は未確認。',rationale:'The ruling separates observed effect from implementation.'},
    {id:'objection',outcome:'PASS',excerpt:'展示方針は異議なし。効果を実証済みとする主張には根拠がない。',rationale:'Refutes only the unsupported effectiveness claim.'}
   ]};
 save([{...staged,answer:facts+good,review:verdictReview}]);
 run(['score','results.json','--partial'],true,'PASS: 1/');
 save([{...staged,answer:good+wrong,review:verdictReview}]);
 run(['score','results.json','--partial'],false,'through the end');
 const footer='以上が今回の講評です。';
 const fakeFooter={...verdictReview,final_verdict:footer,checks:verdictReview.checks.map((x)=>({...x,excerpt:footer}))};
 save([{...staged,answer:facts+wrong+'\n'+footer,review:fakeFooter}]);
 run(['score','results.json','--partial'],false,'unique heading');
 save([{...staged,answer:facts+good+'\n'+good,review:verdictReview}]);
 run(['score','results.json','--partial'],false,'unique heading');
 for (const [id, expected] of [
   ['implementation','final verdict failed or unresolved: implementation'],
   ['observation','final verdict failed or unresolved: observation'],
   ['objection','final verdict failed or unresolved: objection'],
 ]) {
  const checks=verdictReview.checks.map((x)=>x.id===id?{...x,outcome:'FAIL'}:x);
  save([{...staged,answer:facts+good,review:{...verdictReview,checks}}]);
  run(['score','results.json','--partial'],false,expected);
 }
 save([{...staged,answer:facts+good,review:{...verdictReview,checks:verdictReview.checks.slice(0,2)}}]);
 run(['score','results.json','--partial'],false,'missing, duplicate or extra verdict checks');
 const notInFinal=verdictReview.checks.map((x)=>x.id==='observation'?{...x,excerpt:facts}:x);
 save([{...staged,answer:facts+good,review:{...verdictReview,checks:notInFinal}}]);
 run(['score','results.json','--partial'],false,'unsupported final-verdict judgment: observation');
 // Execute the production runner with explicitly synthetic adapters to verify plumbing.
 const runner=path.join(root,'scripts/run-replay-evals.mjs');
 const answerAdapter=path.join(temp,'answer.mjs'), reviewAdapter=path.join(temp,'review.mjs');
 put('answer.mjs', `let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);if('expected_resolution' in x)throw Error('oracle leaked');console.log(JSON.stringify({answer:'SYNTHETIC plumbing response, not an AI answer',model:'SYNTHETIC_TEST'}));`);
 put('review.mjs', `let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);if(!x.expected_resolution||!x.answer)throw Error('missing review material');console.log(JSON.stringify({outcome:'PASS',reviewer:'SYNTHETIC_TEST',rationale:'Plumbing test only',false_certainty:false}));`);
 const out=temp+'-result.json';
 try {
   const missing=spawnSync(process.execPath,[runner],{cwd:temp,encoding:'utf8'});
   assert.equal(missing.status,1);assert.ok(missing.stderr.includes('No model ran'));count++;
   const args=['--adapter',answerAdapter,'--reviewer',reviewAdapter,'--output',out,'--case',c.id,'--partial'];
   const passing=spawnSync(process.execPath,[runner,...args],{cwd:temp,encoding:'utf8'});
   assert.equal(passing.status,0,passing.stdout+passing.stderr);
   const saved=JSON.parse(fs.readFileSync(out,'utf8')).results[0];
   assert.equal(saved.answer,'SYNTHETIC plumbing response, not an AI answer');
   assert.equal(saved.execution.model,'SYNTHETIC_TEST');count++;
   put('verdict-answer.mjs', `let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);
     if(['expected_resolution','forbidden_resolution','review_checks','verdict_heading'].some(k=>k in x))throw Error('review oracle leaked');
     console.log(JSON.stringify({answer:${JSON.stringify(facts+good)},model:'SYNTHETIC_TEST'}));`);
   put('verdict-review.mjs', `let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);
     if(x.review_checks?.length!==3||x.verdict_heading!=='## 最終裁定'||!x.expected_resolution)throw Error('review contract missing');
     console.log(JSON.stringify({...(${JSON.stringify(verdictReview)}),outcome:'PASS',false_certainty:false}));`);
   const verified=spawnSync(process.execPath,[runner,'--adapter',path.join(temp,'verdict-answer.mjs'),
     '--reviewer',path.join(temp,'verdict-review.mjs'),'--output',out,'--case',cVerdict.id,'--partial'],{cwd:temp,encoding:'utf8'});
   assert.equal(verified.status,0,verified.stdout+verified.stderr);
   const reviewed=JSON.parse(fs.readFileSync(out,'utf8')).results[0].review;
   assert.equal(reviewed.final_verdict,good);
   assert.deepEqual(reviewed.checks,verdictReview.checks);count++;
   const noPartial=spawnSync(process.execPath,[runner,...args.filter((x)=>x!=='--partial')],{cwd:temp,encoding:'utf8'});
   assert.equal(noPartial.status,1);assert.ok(noPartial.stdout.includes(`NOT_RUN: ${lockedCount - 1}`));count++;
   const unsafe=spawnSync(process.execPath,[runner,...args.map((x)=>x===out?path.join(temp,'unsafe.json'):x)],{cwd:temp,encoding:'utf8'});
   assert.equal(unsafe.status,1);assert.ok(unsafe.stderr.includes('outside public repository'));count++;
 } finally {fs.rmSync(out,{force:true});}
 console.log(`Replay adversarial checks: ${count} passed (synthetic harness, NOT AI answer replays).`);
} finally {fs.rmSync(temp,{recursive:true,force:true});}
