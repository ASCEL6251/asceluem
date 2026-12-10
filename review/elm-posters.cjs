const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1208-852-0_26.1208.852.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage();
  await page.route('**/bake',r=>r.fulfill({contentType:'text/html',body:'<html></html>'})); await page.goto('http://127.0.0.1:4322/bake');
  const file=fs.readdirSync('asceluem/dist/_astro').find(n=>n.startsWith('flight.'));
  await page.evaluate(async file=>{
   const {startFlight}=await import('/_astro/'+file);
   window.poster=document.createElement('canvas');window.renderElm=await startFlight(poster);
  },file);
  for(const [w,h,name] of [[1440,810,'view'],[780,1486,'portrait']]){
   for(let i=0;i<6;i++){
    const data=await page.evaluate(([w,h,i])=>{
      poster.width=w;poster.height=h;renderElm(i?i+.5:0);
      return poster.toDataURL('image/webp',.92).split(',')[1];
    },[w,h,i]);
    fs.writeFileSync('asceluem/public/media/'+name+i+'.webp',Buffer.from(data,'base64'));
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

