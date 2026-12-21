const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const errs=[];
for(const [w,h,tag] of [[1024,768,'land'],[768,1024,'port'],[390,844,'phone']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(400);
await p.click('#next');await p.click('.card >> nth=1');await p.screenshot({path:`pa-${tag}-tap.png`});
await p.click('[data-part=H]');await p.click('#next');await p.click('[data-v="1"]');await p.screenshot({path:`pa-${tag}-say.png`});
const over=await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]);console.log(tag,over);await p.close();}
// all items sheet
const p=await b.newPage({viewport:{width:1024,height:768}});await p.goto('file://'+__dirname+'/index.html');
for(const id of ['A','C','D','G']){await p.click(`[data-part=${id}]`);for(let i=0;i<6;i++){await p.screenshot({path:`it-${id}${i}.png`,clip:{x:0,y:100,width:1024,height:560}});await p.click('#next');if(i<5)await p.click(`[data-part=${id}]`).catch(()=>{});for(let k=0;k<=i;k++)await p.click('#next');}}
console.log(errs);await b.close();})();
