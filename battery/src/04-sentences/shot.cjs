const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const p=await b.newPage({viewport:{width:760,height:900}});
await p.goto('file:///private/tmp/claude-501/s/268484014272/scratchpad/spreview/index.html');await p.waitForTimeout(600);
await p.screenshot({path:'s1.png',fullPage:true});await b.close();})();
