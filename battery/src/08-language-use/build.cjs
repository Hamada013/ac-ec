const sharp=require('/Users/mac/General/vs code/speech-website/node_modules/sharp');const {P}=require('./items.js');const fs=require('fs');
const SRC={voc:'/Users/mac/General/vs code/vocabulary-builder/images/',sen:'/Users/mac/General/vs code/sentences-builder/images/'};
const file=v=>{const i=v.indexOf(':');return SRC[v.slice(0,i)]+v.slice(i+1)+'.webp';};
(async()=>{for(const [k,v] of Object.entries(P)){const t=await sharp(await sharp(file(v)).flatten({background:'#fff'}).trim({background:'#fff',threshold:18}).toBuffer()).resize(300,300,{fit:'inside'}).toBuffer();
await sharp({create:{width:320,height:320,channels:3,background:'#fff'}}).composite([{input:t,gravity:'center'}]).webp({quality:80}).toFile(`img/${k}.webp`);}
fs.writeFileSync('data.js',fs.readFileSync('items.js','utf8'));console.log('ok');})();
