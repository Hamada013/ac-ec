/* The battery: which item comes next, and the scores. No page code here, so it is fully testable.
   Rules decided 2026-12-21 (docs/BATTERY-PLAN.md):
   - run: start at the child's age band; if any of the first 3 is missed, go back one item at a time until 3 in a row
     are right; items below the base count as right; stop after `stop` misses in a row. Applied in each part.
   - bands: rate the age band; go down until a band is all 2; bands below count as 2; go up until a band has no 2.
   - sound: part A under 6:0, part E from 6:0; practice item first; a part ends after 3 misses in a row;
     2 of the first 3 missed in the start part: go back one part; stop after 2 parts in a row with nothing right.
   Answers are plain numbers: tap/say 1 or 0, repeat 2/1/0, rate 2/1/0. */
(function(root,factory){if(typeof module!=='undefined')module.exports=factory(require('./battery-data.js'));else root.BatteryModel=factory(root.BATTERY);})(this,function(BATTERY){
'use strict';
const SUB=Object.fromEntries(BATTERY.subtests.map(s=>[s.id,s]));
const has=(a,n)=>a[n]!==undefined&&a[n]!==null;
const right=(item,v)=>item.mode==='repeat'?v>0:v===1;
const best=item=>item.mode==='repeat'?2:1;

// Corrected age for babies born before 37 weeks, until 2:0 (approved 2026-12-21).
function correctedAge(ageMonths,weeks){if(ageMonths===null||ageMonths===undefined)return null;if(!weeks||weeks>=37||ageMonths>=24)return ageMonths;return Math.max(0,ageMonths-Math.round((40-weeks)/4.345));}

// Items of a part in age order (stable): a few items were added to a part after the first draft.
const partItems=(sub,part)=>sub.items.map((it,k)=>[it,k]).filter(([i])=>i.part===part).sort((x,y)=>((x[0].age??0)-(y[0].age??0))||x[1]-y[1]).map(([i])=>i);
// The first item of the child's age band: the last listed age at or below the child's age.
function startIndex(items,age){if(age===null||age===undefined)return 0;let s=0,top=-1;items.forEach((it,i)=>{if(it.age<=age&&it.age>top){top=it.age;}});if(top<0)return 0;s=items.findIndex(it=>it.age===top);return Math.max(0,s);}

// ---- run rule, one part ----
function runPart(items,answers,age,stop,baseRun=3){
 const s=startIndex(items,age),A=i=>answers[items[i].n],ok=i=>has(answers,items[i].n)&&right(items[i],A(i)),bad=i=>has(answers,items[i].n)&&!right(items[i],A(i));
 const first=[s,s+1,s+2].filter(i=>i<items.length);
 const pending=first.find(i=>!has(answers,items[i].n));
 const result=(next,base,end)=>{let raw=0,max=0;items.forEach((it,i)=>{max+=best(it);if(i<base)raw+=best(it);else if(i<end&&has(answers,it.n))raw+=right(it,answers[it.n])?(it.mode==='repeat'?answers[it.n]:1):0;});
  return {next:next===null?null:items[next].n,start:items[s]?.n,base,end,done:next===null,raw,max,answered:items.filter(i=>has(answers,i.n)).length};};
 if(pending!==undefined)return result(pending,0,items.length);
 // Base: a run of `baseRun` rights that starts at or below the start.
 let base=-1;for(let b=s;b>=0;b--){if(b+baseRun<=items.length&&Array.from({length:baseRun},(_,k)=>ok(b+k)).every(Boolean)){base=b;break;}}
 if(base<0){let low=s;while(low>0&&has(answers,items[low-1].n))low--;
  // Going back is one item at a time; stop at the first item of the part.
  if(low>0)return result(low-1,0,items.length);base=0;}
 // Forward from the base until `stop` misses in a row.
 let miss=0,end=items.length,next=null;
 for(let i=base;i<items.length;i++){if(!has(answers,items[i].n)){next=i;break;}if(bad(i)){miss++;if(miss>=stop){end=i+1;break;}}else miss=0;}
 if(end<items.length)next=null;
 return result(next,base,end);
}

// ---- bands rule ----
function bandsRule(sub,items,answers,age){
 const bands=sub.bands,inBand=b=>items.filter(i=>i.band===b.id);
 let at=bands.findIndex(b=>age!==null&&age!==undefined&&age>=b.lo&&age<=b.hi);if(at<0)at=age>bands[bands.length-1].hi?bands.length-1:0;
 const full=b=>inBand(b).every(i=>answers[i.n]===2),noTwo=b=>inBand(b).every(i=>has(answers,i.n)&&answers[i.n]!==2);
 const open=b=>inBand(b).find(i=>!has(answers,i.n));
 let next=null,low=at;
 // Down: from the age band until a band is all 2.
 for(let k=at;k>=0;k--){low=k;const u=open(bands[k]);if(u){next=u.n;break;}if(full(bands[k]))break;}
 // Up: one band at a time, stopping after a band with no 2.
 if(next===null)for(let k=at+1;k<bands.length;k++){if(noTwo(bands[k-1]))break;const u=open(bands[k]);if(u){next=u.n;break;}}
 // Bands below the first full band count as 2; if no band is full, nothing is credited.
 if(!full(bands[low]))low=0;
 const credited=new Set(bands.slice(0,low).flatMap(b=>inBand(b).map(i=>i.n)));
 const score=part=>{const its=part?items.filter(i=>i.part===part):items;let raw=0;for(const i of its)raw+=credited.has(i.n)?2:(answers[i.n]||0);return {raw,max:its.length*2};};
 // The highest band where every item is 2 (credited bands count).
 const topFull=side=>{let t=null;bands.forEach((b,k)=>{const its=inBand(b).filter(i=>!side||i.part===side);if(its.length&&its.every(i=>credited.has(i.n)||answers[i.n]===2))t=b;});return t;};
 return {next,done:next===null,start:bands[at].id,low:bands[low].id,score,topFull,credited};
}

// ---- sound rule ----
function soundRule(sub,answers,age){
 const parts=sub.parts.map(p=>p.id),startPart=age!==null&&age!==undefined&&age>=sub.startPart.under?sub.startPart.old:sub.startPart.young;
 const its=p=>sub.items.filter(i=>i.part===p),scored=p=>its(p).filter(i=>!i.practice);
 const partState=p=>{const sc=scored(p);let miss=0,ended=false,r=0;for(const i of sc){if(!has(answers,i.n))break;if(answers[i.n]===1){r++;miss=0;}else{miss++;if(miss>=sub.partStop){ended=true;break;}}}
  const all=sc.every(i=>has(answers,i.n));return {done:ended||all,right:r,firstMiss:sc.slice(0,3).filter(i=>has(answers,i.n)&&answers[i.n]!==1).length,firstDone:sc.slice(0,3).every(i=>has(answers,i.n))};};
 const nextIn=p=>{const pr=its(p).find(i=>i.practice);if(pr&&!has(answers,pr.n))return pr.n;const st=partState(p);if(st.done)return null;const u=scored(p).find(i=>!has(answers,i.n));return u?u.n:null;};
 let si=parts.indexOf(startPart),low=si;
 // Base: going back one part at a time while 2 of the first 3 are missed.
 for(let k=si;k>=0;k--){low=k;const n=nextIn(parts[k]);if(n)return finish(n);const st=partState(parts[k]);if(!(st.firstDone&&st.firstMiss>=2))break;}
 // Forward
 let empty=0;
 for(let k=si+1;k<parts.length;k++){const prev=partState(parts[k-1]);empty=prev.right===0?empty+1:0;if(empty>=sub.emptyParts)return finish(null);const n=nextIn(parts[k]);if(n)return finish(n);}
 return finish(null);
 function finish(next){const credited=new Set(parts.slice(0,low).flatMap(p=>scored(p).map(i=>i.n)));
  const score=p=>{const list=p?scored(p):sub.items.filter(i=>!i.practice);let raw=0;for(const i of list)raw+=credited.has(i.n)?1:(answers[i.n]===1?1:0);return {raw,max:list.length};};
  return {next,done:next===null,startPart,lowPart:parts[low],score,credited};}
}

// ---- story ----
// answers: {parts:{'A:name:pic':1}, links:{A:[..]}, feel:{A:[..]}, errors:{A:n}, q:{AQ1:1}}
function storyScore(sub,story,ans={}){
 const on=story.parts.filter(p=>ans.parts&&ans.parts[`${story.id}:${p.pic}:${p.name}`]);
 const episodes=[...new Set(story.parts.map(p=>p.group).filter(g=>g!=='البداية'))].map(g=>{const n=['الهدف','المحاولة','النتيجة'].filter(k=>on.some(p=>p.group===g&&p.name===k)).length;return {group:g,level:n===3?'complete':n===2?'incomplete':'sequence'};});
 const q=story.questions.filter(x=>ans.q&&ans.q[x.n]===1).length;
 return {parts:on.length,partsMax:story.parts.length,episodes,links:(ans.links?.[story.id]||[]).length,feel:(ans.feel?.[story.id]||[]).length,errors:ans.errors?.[story.id]||0,questions:q,questionsMax:story.questions.length};
}

// ---- one subtest ----
function subtest(id,answers={},age=null){
 const sub=SUB[id];if(!sub)throw new Error('unknown subtest '+id);
 if(sub.rule==='bands'){const r=bandsRule(sub,sub.items,answers,age);const parts=Object.fromEntries(sub.parts.map(p=>[p.id,r.score(p.id)]));const t=r.score();return {id,next:r.next,done:r.done,raw:t.raw,max:t.max,parts,top:Object.fromEntries(sub.parts.map(p=>[p.id,r.topFull(p.id)?.label||null]))};}
 if(sub.rule==='sound'){const r=soundRule(sub,answers,age);const parts=Object.fromEntries(sub.parts.map(p=>[p.id,r.score(p.id)]));const t=r.score();return {id,next:r.next,done:r.done,raw:t.raw,max:t.max,parts,startPart:r.startPart};}
 if(sub.rule==='all'){const stories=sub.stories.map(s=>storyScore(sub,s,answers));return {id,next:null,done:false,stories,raw:stories.reduce((a,s)=>a+s.parts,0),max:stories.reduce((a,s)=>a+s.partsMax,0)};}
 // run and mixed: part by part, in order.
 let next=null;const parts={};
 for(const p of sub.parts){const its=partItems(sub,p.id);
  if(p.rule==='bands'){const r=bandsRule(sub,its,answers,age);const sc=r.score();parts[p.id]={...sc,done:r.done};if(next===null&&r.next)next=r.next;continue;}
  if(sub.id==='use'&&age!==null&&age<its[0].age){parts[p.id]={raw:0,max:its.length,done:true,skipped:true};continue;}
  const r=runPart(its,answers,age,sub.stop,sub.base);parts[p.id]={raw:r.raw,max:r.max,done:r.done,base:r.base};if(next===null&&r.next)next=r.next;}
 const vals=Object.values(parts).filter(p=>!p.skipped);
 return {id,next,done:next===null,raw:vals.reduce((a,p)=>a+p.raw,0),max:vals.reduce((a,p)=>a+p.max,0),parts};
}

// Subtests for an age (months): which ones apply.
const forAge=age=>BATTERY.subtests.filter(s=>age===null||age===undefined||(age>=s.ages.lo&&age<=s.ages.hi)).map(s=>s.id);
const item=(id,n)=>{const s=SUB[id];if(s.items)return s.items.find(i=>i.n===n)||null;return null;};

return {BATTERY,SUB,correctedAge,partItems,startIndex,runPart,subtest,storyScore,forAge,item};
});
