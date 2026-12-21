const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
const sharp=require('/Users/mac/General/vs code/speech-website/node_modules/sharp');
(async()=>{const b=await webkit.launch();const p=await b.newPage({viewport:{width:760,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(800);
await p.screenshot({path:'r-top.png',clip:{x:0,y:0,width:760,height:900}});
// contact sheet of all 30 pictures with sentence
const rows=await p.$$eval('.item',a=>a.map(e=>[e.querySelector('.n').textContent,e.querySelector('img').getAttribute('src'),e.querySelector('.say').textContent]));
const c=250,cols=5,comp=[];for(const [i,[n,src,say]] of rows.entries()){const buf=await sharp(__dirname+'/'+src).resize(c-10,c-60,{fit:'contain',background:'#fff'}).flatten({background:'#fff'}).toBuffer();
comp.push({input:buf,left:(i%cols)*c+5,top:Math.floor(i/cols)*c+5});comp.push({input:Buffer.from(`<svg width="${c}" height="50"><text x="${c-6}" y="20" font-size="14" text-anchor="end" font-family="Geeza Pro" direction="rtl">${n} ${say}</text></svg>`),left:(i%cols)*c,top:Math.floor(i/cols)*c+c-52});}
await sharp({create:{width:cols*c,height:Math.ceil(rows.length/cols)*c,channels:3,background:'#fff'}}).composite(comp).png().toFile('r-pics.png');
console.log(errs);await b.close();})();
