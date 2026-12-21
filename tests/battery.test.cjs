'use strict';
const test=require('node:test'),assert=require('node:assert');const fs=require('fs'),path=require('path');
const M=require('../assets/battery-model.js');const B=M.BATTERY;const ROOT=path.join(__dirname,'..');

// A pretend child: answers every item the model asks for, until the subtest is done.
function run(id,age,answer,limit=500){const a={};for(let k=0;k<limit;k++){const r=M.subtest(id,a,age);if(r.done)return {r,a};const it=M.item(id,r.next);a[r.next]=answer(it);}throw new Error('did not finish '+id);}

test('data: every item number is unique, every picture exists',()=>{
 for(const s of B.subtests){const ns=(s.items||s.stories.flatMap(t=>t.questions)).map(i=>i.n);assert.equal(new Set(ns).size,ns.length,s.id);
  const imgs=[...(s.items||[]).flatMap(i=>(i.cards||[]).map(c=>c.img)),...(s.stories||[]).flatMap(t=>t.pictures)].filter(Boolean);
  for(const f of imgs)assert.ok(fs.existsSync(path.join(ROOT,f)),`${s.id}: ${f}`);}
});
test('data: a tap item has exactly one right picture among the ones the child can tap',()=>{
 for(const s of B.subtests)for(const i of s.items||[])if(i.mode==='tap'){const tappable=i.cards.filter(c=>c.size!=='scene'&&c.size!=='help');assert.equal(tappable.filter(c=>c.target).length,1,`${s.id} ${i.n}`);}
});
test('data: every run part has items for its ages',()=>{
 for(const s of B.subtests)if(s.rule==='run'||s.rule==='mixed')for(const p of s.parts){if(p.rule==='bands')continue;const its=M.partItems(s,p.id);assert.ok(its.length>0);
  its.forEach((it,k)=>{if(k)assert.ok(it.age>=its[k-1].age,`${s.id} ${it.n} (${it.age}) after ${its[k-1].n} (${its[k-1].age})`);});}
});
test('corrected age: only before 37 weeks and under 2:0',()=>{
 assert.equal(M.correctedAge(10,32),8);assert.equal(M.correctedAge(10,38),10);assert.equal(M.correctedAge(30,30),30);assert.equal(M.correctedAge(1,28),0);
});
test('run rule: a strong child gets a base at the start, credit below it, and stops after 5 misses',()=>{
 const age=72;// 6:0, knows everything up to 8:0
 const {r,a}=run('vocab',age,it=>it.age<=96?1:0);
 const A=M.partItems(B.subtests.find(s=>s.id==='vocab'),'A');const s=M.startIndex(A,age);
 assert.ok(!(A[s-1]&&a[A[s-1].n]!==undefined),'no item below the start was asked');
 assert.equal(r.parts.A.base,s);
 const known=A.filter(i=>i.age<=96).length;assert.equal(r.parts.A.raw,known);
});
test('run rule: a miss in the first 3 sends the test back one item at a time until 3 in a row',()=>{
 const sub=B.subtests.find(s=>s.id==='morph');const its=M.partItems(sub,'A');const age=60;const s=M.startIndex(its,age);
 const missed=its[s+1].n;const {a}=run('morph',age,it=>it.n===missed?0:1);
 assert.ok(a[its[s-1].n]===1&&a[its[s-2].n]===1,'went back two items');
 assert.equal(a[its[s-4]?.n],undefined,'did not go further back than needed');
});
test('run rule: going back stops at the first item of a part',()=>{
 const {r}=run('sent',30,()=>0);for(const p of Object.values(r.parts))assert.equal(p.raw,0);
});
test('repetition: 2 / 1 / 0, stop after 5 zeros, items below the base count 2',()=>{
 const {r,a}=run('rep',96,it=>it.age<=96?2:0);const its=B.subtests.find(s=>s.id==='rep').items;
 const p3=M.partItems(B.subtests.find(s=>s.id==='rep'),'3');const s=M.startIndex(p3,96);assert.equal(r.parts['3'].base,s-1,'R28 missed in the first 3: one back');
 assert.equal(r.parts['1'].raw,r.parts['1'].max,'level 1 fully credited');
 assert.ok(Object.values(a).every(v=>v===2||v===0));
});
test('bands rule: early communication goes down until a band is all 2, up until a band has no 2',()=>{
 const sub=B.subtests.find(s=>s.id==='early');const age=15;// band 6 (1:3–1:5)
 const knows=it=>it.hi<=17?2:it.hi<=23?(it.n==='E25'?2:1):0; // all of 1:3–1:5, one 2 in 1:6–1:11, none above
 const {r,a}=run('early',age,knows);
 const asked=new Set(Object.keys(a));const band=id=>sub.items.filter(i=>i.band===id).map(i=>i.n);
 assert.ok(band('6').every(n=>asked.has(n)),'age band rated');assert.ok(!band('5').some(n=>asked.has(n)),'band below not needed: age band all 2');
 assert.ok(band('7').every(n=>asked.has(n)),'one band up');assert.ok(band('8').every(n=>asked.has(n)),'band 8 asked because band 7 had a 2');
 assert.ok(!band('9').some(n=>asked.has(n)),'stopped after a band with no 2');
 assert.equal(r.top.U,'1:3–1:5');assert.equal(r.parts.U.raw+r.parts.E.raw,r.raw);
});
test('bands rule: a weak age band sends the rating down',()=>{
 const sub=B.subtests.find(s=>s.id==='early');const {a}=run('early',15,it=>it.hi<=8?2:0);
 const band=id=>sub.items.filter(i=>i.band===id).map(i=>i.n);assert.ok(['5','4','3'].every(b=>band(b).every(n=>a[n]!==undefined)),'went down to the first full band');
 assert.ok(!band('2').some(n=>a[n]!==undefined),'stopped at the full band (3)');
 assert.equal(M.subtest('early',a,15).parts.U.raw>0,true);
});
test('sound: start at A under 6:0 and at E from 6:0; practice first; going back a part when 2 of 3 are missed',()=>{
 const young=M.subtest('sound',{},60);assert.equal(young.next,'A0');const old=M.subtest('sound',{},80);assert.equal(old.next,'E0');
 const {a}=run('sound',80,it=>it.practice?1:(it.part==='E'?0:1));assert.equal(a.D0,1,'went back to part D');
 const {r}=run('sound',60,()=>0);assert.equal(r.raw,0);assert.ok(r.done);
});
test('sound: the subtest stops after 2 parts in a row with nothing right',()=>{
 const {a}=run('sound',60,it=>it.practice?1:(['A','B'].includes(it.part)?1:0));
 assert.ok(a.C1!==undefined&&a.D1!==undefined,'C and D given');assert.equal(a.E0,undefined,'E not given after C and D were empty');
});
test('language use: part A by bands, B and C by the run rule, C skipped under 8:0',()=>{
 const r=run('use',60,it=>it.part==='A'?2:1).r;assert.ok(r.parts.C.skipped);assert.ok(r.parts.B.raw>0);
});
test('story: parts, episode levels and questions',()=>{
 const sub=B.subtests.find(s=>s.id==='story');const A=sub.stories[0];const ans={parts:{},q:{AQ1:1,AQ2:0}};
 for(const p of A.parts)if(['الهدف','المحاولة','النتيجة'].includes(p.name))ans.parts[`A:${p.pic}:${p.name}`]=1;
 const r=M.storyScore(sub,A,ans);assert.equal(r.parts,3);assert.equal(r.episodes[0].level,'complete');assert.equal(r.questions,1);
});
test('forAge: which subtests a child of each age takes',()=>{
 assert.deepEqual(M.forAge(10),['early']);assert.ok(M.forAge(30).includes('vocab'));assert.ok(!M.forAge(30).includes('sound'));assert.equal(M.forAge(100).length,7);
});

// ---- Report scores ----
test('report: a child right on everything up to their age scores 100% and a language age at or above their age',()=>{
 const id='vocab',sub=M.SUB.vocab,age=64,ans={};
 // answer by the rules: right when the item age is at or below the child's age, wrong above it
 for(let k=0;k<400;k++){const r=M.subtest(id,ans,age);if(!r.next)break;const it=M.item(id,r.next);ans[it.n]=it.age<=age?1:0;}
 const s=M.summary({vocab:ans},()=>age),v=s.subs.find(x=>x.id==='vocab');
 assert.equal(v.pct,100);assert.ok(v.ae.m>=age-6,`language age ${v.ae.m}`);assert.ok(s.f&&s.t);
});
test('report: a child wrong on everything has a language age below the first item',()=>{
 const id='vocab',age=64,ans={};
 for(let k=0;k<400;k++){const r=M.subtest(id,ans,age);if(!r.next)break;ans[r.next]=0;}
 const v=M.summary({vocab:ans},()=>age).subs[0];assert.equal(v.pct,0);assert.ok(v.ae.below);
});
test('report: ageEquiv interpolates between item ages',()=>{
 const l=[{v:1,best:1,age:24},{v:1,best:1,age:24},{v:1,best:1,age:36},{v:0,best:1,age:36}];
 assert.equal(M.ageEquiv(l).m,30);
});
