const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const p=await b.newPage({viewport:{width:1180,height:820}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///private/tmp/claude-501/s/268484014272/scratchpad/mpreview/index.html');await p.waitForTimeout(600);
await p.screenshot({path:'s1.png'});await p.locator('#pB').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,-80));await p.waitForTimeout(300);await p.screenshot({path:'s2.png'});
console.log(await p.locator('.card.miss').count(),'missing');await b.close();})();
