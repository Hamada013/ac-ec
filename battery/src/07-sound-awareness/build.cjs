const sharp=require('/Users/mac/General/vs code/speech-website/node_modules/sharp');const {P,ITEMS}=require('./items.js');
const SRC={voc:'/Users/mac/General/vs code/vocabulary-builder/images/',sen:'/Users/mac/General/vs code/sentences-builder/images/'};
const file=v=>{const i=v.indexOf(':');return SRC[v.slice(0,i)]+v.slice(i+1)+'.webp';};
(async()=>{const keys=new Set(ITEMS.flatMap(i=>i[4]));for(const k of keys){const t=await sharp(await sharp(file(P[k])).flatten({background:'#fff'}).trim({background:'#fff',threshold:18}).toBuffer()).resize(280,280,{fit:'inside'}).toBuffer();
await sharp({create:{width:300,height:300,channels:3,background:'#fff'}}).composite([{input:t,gravity:'center'}]).webp({quality:80}).toFile(`img/${k}.webp`);}
const fs=require('fs');fs.writeFileSync('data.js',fs.readFileSync('items.js','utf8'));console.log('built',keys.size);})();
