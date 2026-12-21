const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const p=await b.newPage({viewport:{width:1200,height:900}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file:///private/tmp/claude-501/s/268484014272/scratchpad/vpreview/index.html');await p.waitForTimeout(800);
await p.addStyleTag({content:'#list{display:grid;grid-template-columns:1fr 1fr;gap:8px}#list h2{grid-column:1/-1}.item{margin:0!important;padding:10px!important}.card{width:110px!important;height:110px!important}.card.help,.card.scene{width:110px!important}'});
await p.screenshot({path:'s1.png',fullPage:true});console.log(e);await b.close();})();
