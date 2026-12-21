const sharp=require('/Users/mac/General/vs code/speech-website/node_modules/sharp'),fs=require('fs'),path=require('path');
const {P,ITEMS}=require('./items.js');
const SRC={voc:'/Users/mac/General/vs code/vocabulary-builder/images/',sen:'/Users/mac/General/vs code/sentences-builder/images/',bank:'/Users/mac/General/picture bank/'};
const file=v=>{const i=v.indexOf(':'),k=v.slice(0,i),r=v.slice(i+1);return SRC[k]+r+(/\.\w+$/.test(r)?'':'.webp');};
const trim=async v=>sharp(await sharp(file(v)).flatten({background:'#fff'}).trim({background:'#fff',threshold:18}).toBuffer());
async function single(k){if(k.startsWith('sc_')){const f=await sharp(file(P[k])).flatten({background:'#fff'}).resize(480,270,{fit:'cover'}).toBuffer();return sharp(f);}const f=await (await trim(P[k])).resize(300,300,{fit:'inside'}).toBuffer();return sharp({create:{width:320,height:320,channels:3,background:'#fff'}}).composite([{input:f,gravity:'center'}]);}
// a+b: two pictures side by side in one card, the person larger than the thing.
async function stack(parts){const g=await (await trim(P[parts[0]])).resize({width:300,height:185,fit:'inside'}).toBuffer({resolveWithObject:true});const o=await (await trim(P[parts[1]])).resize({width:200,height:115,fit:'inside'}).toBuffer({resolveWithObject:true});
return sharp({create:{width:320,height:320,channels:3,background:'#fff'}}).composite([{input:g.data,left:Math.round((320-g.info.width)/2),top:8},{input:o.data,left:Math.round((320-o.info.width)/2),top:320-8-o.info.height}]);}
async function combo(keys){const parts=keys.split('+');if(/boys|kids/.test(parts[0]))return stack(parts);const TH=k=>/boys|kids|family/.test(k)?250:null;const raw=[];for(const [i,k] of parts.entries()){const h=TH(k)||(i===0?290:190);raw.push(await (await trim(P[k])).resize({height:h}).toBuffer({resolveWithObject:true}));}
let w=raw.reduce((a,b)=>a+b.info.width,0)+10*(raw.length-1);const f=Math.min(1,300/w);const bufs=[];for(const b of raw){bufs.push(f<1?await sharp(b.data).resize(Math.round(b.info.width*f)).toBuffer({resolveWithObject:true}):b);}
w=bufs.reduce((a,b)=>a+b.info.width,0)+10*(bufs.length-1);let x=Math.round((320-w)/2);const comp=bufs.map(b=>{const c={input:b.data,left:Math.max(0,x),top:Math.max(0,320-10-b.info.height)};x+=b.info.width+10;return c;});
return sharp({create:{width:320,height:320,channels:3,background:'#fff'}}).composite(comp);}
(async()=>{const keys=new Set(ITEMS.flatMap(i=>i[6].map(c=>c[0]).filter(Boolean)));for(const k of keys){const img=k.includes('+')?await combo(k):await single(k);await img.webp({quality:80}).toFile(`img/${k}.webp`);}fs.writeFileSync(__dirname+'/data.js','const P='+JSON.stringify(P)+';\nconst ITEMS='+JSON.stringify(ITEMS)+';');console.log('built',keys.size);})();
