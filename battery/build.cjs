#!/usr/bin/env node
/* Builds the battery for the app from the approved item lists in battery/src.
   Writes assets/battery-data.js and the card pictures in images/battery/<subtest>/.
   Run: node battery/build.cjs            (data and missing pictures)
        node battery/build.cjs --pictures (rebuild every picture)
   Pictures come from the new set (style of «ما اسمي؟»), the كلمة and جملة libraries and the picture bank on this Mac. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),SRC=path.join(__dirname,'src');
const LIB={voc:'/Users/mac/General/vs code/vocabulary-builder/images/',sen:'/Users/mac/General/vs code/sentences-builder/images/',bank:'/Users/mac/General/picture bank/',new:'/Users/mac/General/vs code/previews/ac-ec-new/art/'};
const SHARP=['/Users/mac/General/vs code/speech-website/node_modules/sharp','sharp'];
const ALL=process.argv.includes('--pictures');

const months=t=>{const m=String(t).match(/^(\d+):(\d+)/);return m?+m[1]*12+ +m[2]:null;};
const range=t=>{const [a,b]=String(t).split(/[–-]/);return {lo:months(a),hi:months(b)};};
const fileId=k=>/^[\w.+-]+$/.test(k)?k.replace(/\+/g,'_'):'k'+crypto.createHash('sha1').update(k).digest('hex').slice(0,10);
const load=d=>require(path.join(SRC,d,'items.js'));

// ---------- pictures ----------
const jobs=[]; // {sid,key,P,kind}
const img=(sid,key,P)=>{if(!key)return null;const id=fileId(key.replace(/\//g,'-'));jobs.push({sid,key,P,id});return `images/battery/${sid}/${id}.webp`;};
// card [key,count,isTarget,label,size] -> {img,count,target,label,size}
const card=(sid,P)=>c=>({img:img(sid,c[0],P),count:c[1]||1,target:!!c[2],label:c[3]||'',size:c[4]||''});

const out={version:'2026-12-29',subtests:[]};
const add=s=>out.subtests.push(s);

// 1 Early communication: rated by band.
{const {BANDS,ITEMS}=load('01-early-communication');const B=Object.fromEntries(BANDS);
 add({id:'early',no:1,title:'التواصل المبكر',ages:range('0:0–2:11'),rule:'bands',
  bands:BANDS.map(([id,l])=>({id,label:l,...range(l)})),
  parts:[{id:'U',title:'فهم'},{id:'E',title:'تعبير'}],
  items:ITEMS.map(([n,b,side,q,how,src])=>({n,band:b,part:side,mode:'rate',prompt:q,how,source:src,...range(B[b])}))});}

// 2 Vocabulary, 3 Morphology, 4 Sentences: tap (C) or say (P), base and stop per part.
const PARTS={
 vocab:{A:['A','فهم الكلمات'],B:['B','تسمية الصور'],C:['C','فهم الأفعال'],B2:['D','تسمية الأفعال'],D:['E','فهم الصفات'],D2:['F','الأضداد'],E:['G','أسماء الفئات']},
 morph:{A:['A','العدد: مفرد، مثنى، جمع'],B:['B','المذكر والمؤنث'],C:['C','«ال» والملكية'],D:['D','الأفعال'],E:['E','المقارنة'],F:['F','الجذر والوزن']},
 sent:{A:['A','كلمات المكان'],B:['B','النفي'],C:['C','الأسئلة'],D:['D','مين عمل شو: ضمائر المفعول'],E:['E','ربط الجمل'],F:['F','جمل أطول: «اللي» وجملتين بوحدة']},
};
for(const [sid,no,dir,title,stop] of [['vocab',2,'02-vocabulary','المفردات',5],['morph',3,'03-morphology','الصرف',4],['sent',4,'04-sentences','التراكيب',4]]){
 const {P,ITEMS}=load(dir);const parts=[...new Set(ITEMS.map(i=>i[1]))];
 const words=sid==='sent'?require(path.join(SRC,dir,'words.js')).WORDS:null;
 add({id:sid,no,title,ages:range(sid==='vocab'?'2:0–12:11':'2:6–12:11'),rule:'run',base:3,stop,
  parts:parts.map(p=>({id:p,label:PARTS[sid][p][0],title:PARTS[sid][p][1]})),words,
  items:ITEMS.map(([n,part,age,type,prompt,answer,cards])=>({n,part,age:months(age),mode:type==='C'?'tap':'say',prompt,answer,cards:(cards||[]).map(card(sid,P))}))});}

// 5 Sentence repetition: 2 / 1 / 0.
{const {P,ITEMS}=load('05-sentence-repetition');
 add({id:'rep',no:5,title:'إعادة الجمل',ages:range('4:0–12:11'),rule:'run',base:3,stop:5,
  parts:[{id:'1',title:'المستوى 1'},{id:'2',title:'المستوى 2'},{id:'3',title:'المستوى 3'}],
  items:ITEMS.map(([n,level,age,sentence,structure,keep,link,pic])=>({n,part:String(level),age:months(age),mode:'repeat',prompt:sentence,answer:keep,structure,link:link==='—'?'':link,cards:[{img:img('rep',pic,P),count:1,target:false,label:'',size:pic.startsWith('sc_')?'scene':''}]}))});}

// 6 Narrative: two stories of 6 pictures.
{const {STORIES,LINKS,FEEL}=load('06-narrative');
 add({id:'story',no:6,title:'السرد',ages:range('4:0–12:11'),rule:'all',links:LINKS,feel:FEEL,
  stories:STORIES.map(s=>({id:s.id,title:s.title,mode:s.mode,model:s.model,
   pictures:[1,2,3,4,5,6].map(n=>img('story',`new:${s.id}${n}`,null)),
   parts:s.parts.map(([pic,group,name,ok])=>({pic,group,name,ok})),
   questions:s.questions.map(([q,a],i)=>({n:`${s.id}Q${i+1}`,prompt:q,answer:a}))}))});}

// 7 Sound awareness: 9 parts, each with a practice item.
{const {P,PARTS:SP,ITEMS}=load('07-sound-awareness');
 add({id:'sound',no:7,title:'الوعي الصوتي',ages:range('4:6–12:11'),rule:'sound',partStop:3,emptyParts:2,startPart:{under:72,young:'A',old:'E'},
  parts:SP.map(([id,title,age,mode,how])=>({id,title,age:months(age),mode,how})),
  items:ITEMS.map(([n,part,prompt,answer,cards])=>({n,part,practice:n.endsWith('0'),mode:SP.find(p=>p[0]===part)[3],prompt,answer,cards:cards.map((k,i)=>({img:img('sound',k,P),count:1,target:i===0,label:'',size:''}))}))});}

// 8 Language use: A rated by band, B and C said.
{const {P,BANDS,A,B,C}=load('08-language-use');const BB=Object.fromEntries(BANDS);
 add({id:'use',no:8,title:'الاستخدام الاجتماعي للغة',ages:range('1:0–12:11'),rule:'mixed',base:3,stop:4,
  bands:BANDS.map(([id,l])=>({id,label:l,...range(l)})),
  parts:[{id:'A',title:'قائمة الملاحظة',rule:'bands'},{id:'B',title:'شو بتقول؟',rule:'run'},{id:'C',title:'التلميح والمزح والتعابير',rule:'run'}],
  items:[...A.map(([n,b,t])=>({n,part:'A',band:b,mode:'rate',prompt:t,...range(BB[b])})),
   ...B.map(([n,age,s,ok,pic])=>({n,part:'B',age:months(age),mode:'say',prompt:s,answer:ok,cards:pic?[{img:img('use',pic,P),count:1,target:false,label:'',size:''}]:[]})),
   ...C.map(([n,age,s,q,ok])=>({n,part:'C',age:months(age),mode:'say',prompt:s,question:q,answer:ok,cards:[]}))]});}

// ---------- write data ----------
const dataFile=path.join(ROOT,'assets/battery-data.js');
fs.writeFileSync(dataFile,`/* Built by battery/build.cjs from battery/src. Do not edit by hand. */\n(function(root){const BATTERY=${JSON.stringify(out)};if(typeof module!=='undefined')module.exports=BATTERY;else root.BATTERY=BATTERY;})(this);\n`);
const count=out.subtests.reduce((a,s)=>a+(s.items?s.items.length:s.stories.reduce((b,t)=>b+t.parts.length+t.questions.length,0)),0);
console.log('data:',out.subtests.map(s=>`${s.no}.${s.id}`).join(' '),'·',count,'items');

// ---------- build pictures ----------
(async()=>{let sharp;for(const p of SHARP){try{sharp=require(p);break;}catch{}}if(!sharp){console.log('sharp not found: pictures skipped');return;}
 const src=v=>{const i=v.indexOf(':'),k=v.slice(0,i),r=v.slice(i+1);if(k==='tmp')return path.join(__dirname,'tmp',r);return LIB[k]+r+(/\.\w+$/.test(r)?'':'.webp');};
 const trim=async v=>sharp(await sharp(src(v)).flatten({background:'#fff'}).trim({background:'#fff',threshold:18}).toBuffer());
 const W=480;const blank=()=>sharp({create:{width:W,height:W,channels:3,background:'#fff'}});
 const ref=(P,k)=>P?P[k]:k;
 async function single(P,k){const f=await (await trim(ref(P,k))).resize(450,450,{fit:'inside'}).toBuffer();return blank().composite([{input:f,gravity:'center'}]);}
 async function scene(P,k){return sharp(await (await trim(ref(P,k))).resize(760,475,{fit:'contain',background:'#fff'}).extend({top:12,bottom:13,left:20,right:20,background:'#fff'}).toBuffer());}
 async function seq(P,k){return sharp(await (await trim(k)).resize(700,700,{fit:'contain',background:'#fff'}).extend({top:10,bottom:10,left:10,right:10,background:'#fff'}).toBuffer());}
 async function stack(P,parts){const g=await (await trim(ref(P,parts[0]))).resize({width:450,height:278,fit:'inside'}).toBuffer({resolveWithObject:true});const o=await (await trim(ref(P,parts[1]))).resize({width:300,height:172,fit:'inside'}).toBuffer({resolveWithObject:true});
  return blank().composite([{input:g.data,left:Math.round((W-g.info.width)/2),top:12},{input:o.data,left:Math.round((W-o.info.width)/2),top:W-12-o.info.height}]);}
 async function combo(P,key){if(key.includes('/'))return stack(P,key.split('/'));const parts=key.split('+');if(/boys|kids/.test(parts[0]))return stack(P,parts);
  const same=parts.every(p=>p===parts[0]);const TH=k=>/boys|kids|family/.test(k)?375:k==='dad'?435:k==='mum'&&parts[0]==='dad'?400:null;const raw=[];
  for(const [i,k] of parts.entries()){const h=TH(k)||(same?375:(i===0?435:285));raw.push(await (await trim(ref(P,k))).resize({height:h}).toBuffer({resolveWithObject:true}));}
  let w=raw.reduce((a,b)=>a+b.info.width,0)+15*(raw.length-1);const f=Math.min(1,450/w);const bufs=[];for(const b of raw)bufs.push(f<1?await sharp(b.data).resize(Math.round(b.info.width*f)).toBuffer({resolveWithObject:true}):b);
  w=bufs.reduce((a,b)=>a+b.info.width,0)+15*(bufs.length-1);let x=Math.round((W-w)/2);
  return blank().composite(bufs.map(b=>{const c={input:b.data,left:Math.max(0,x),top:Math.max(0,W-15-b.info.height)};x+=b.info.width+15;return c;}));}
 // The 3-car row used by sentence repetition R5.
 fs.mkdirSync(path.join(__dirname,'tmp'),{recursive:true});
 const repP=load('05-sentence-repetition').P;await (await combo(repP,'car+car+car')).png().toFile(path.join(__dirname,'tmp/cars3.png'));
 const seen=new Set();let made=0,kept=0,missing=[];
 for(const j of jobs){const outFile=path.join(ROOT,'images/battery',j.sid,j.id+'.webp');if(seen.has(outFile))continue;seen.add(outFile);
  if(!ALL&&fs.existsSync(outFile)){kept++;continue;}
  fs.mkdirSync(path.dirname(outFile),{recursive:true});
  try{const k=j.key;const im=j.sid==='story'?await seq(null,k):k.startsWith('sc_')?await scene(j.P,k):/[+/]/.test(k)&&!(j.P&&j.P[k])?await combo(j.P,k):await single(j.P,k);
   await im.webp({quality:80}).toFile(outFile);made++;}catch(e){missing.push(`${j.sid}:${j.key} (${e.message.split('\n')[0]})`);}}
 console.log('pictures: made',made,'kept',kept,missing.length?'\nmissing:\n '+missing.join('\n '):'');
})();
