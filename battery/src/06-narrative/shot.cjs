const {webkit}=require('/Users/mac/General/vs code/speech-website/node_modules/playwright');
(async()=>{const b=await webkit.launch();const p=await b.newPage({viewport:{width:820,height:1180}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(500);
const A='[data-s=A] ';await p.screenshot({path:'m1.png'});
await p.click(A+'[data-tab=child]');await p.screenshot({path:'m2.png'});
await p.click(A+'[data-open]');await p.click(A+'.part >> nth=0');await p.click(A+'.part >> nth=2');await p.click(A+'summary');await p.click(A+'[data-link="بعدين"]');await p.click(A+'[data-err]');
await p.screenshot({path:'m3.png',fullPage:true});
for(let i=0;i<5;i++){await p.click(A+'[data-go="1"]');await p.click(A+'[data-open]');await p.click(A+'.part >> nth=0');}
await p.click(A+'[data-tab=sum]');console.log(errs,await p.locator(A+'.sum').innerText());await b.close();})();
