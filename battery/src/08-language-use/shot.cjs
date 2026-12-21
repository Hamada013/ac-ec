const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const errs=[];
for(const [w,h,tag] of [[1024,768,'land'],[768,1024,'port'],[390,844,'phone']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(300);await p.click('[data-r="2"]');await p.waitForTimeout(400);await p.screenshot({path:`lu-${tag}-a.png`});
await p.click('[data-part=B]');await p.click('#next');await p.screenshot({path:`lu-${tag}-b.png`});
await p.click('[data-part=C]');await p.click('[data-reveal]');await p.screenshot({path:`lu-${tag}-c.png`});
console.log(tag,await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]));await p.close();}
console.log(errs);await b.close();})();
