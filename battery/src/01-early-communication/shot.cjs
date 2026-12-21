const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const errs=[];
for(const [w,h,tag] of [[1024,768,'land'],[768,1024,'port'],[390,844,'phone']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(300);await p.click('[data-band="6"]');await p.click('[data-s=told]');await p.screenshot({path:`ec-${tag}.png`});
console.log(tag,await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth]));await p.close();}
console.log(errs);await b.close();})();
