const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1205-35-0_26.1205.35.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try{
for(const [width,height,kind] of [[1440,810,'view'],[390,844,'portrait']]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:width<500?2:1});
  p.on('pageerror',console.error);
  p.on('console', m=>{if(!m.text().includes('404'))console.log(m.text())});
  await p.goto('http://127.0.0.1:4321/');
  await p.waitForFunction(()=>!!draw,null,{timeout:10000});
  for(let i=0;i<6;i++){
    let data=await p.evaluate(i=>{
      jump(i);draw(stop(i));
      return canvas.toDataURL('image/webp',.92).split(',')[1];
    },i);
    require('fs').writeFileSync('asceluem/dist/media/'+kind+i+'.webp',Buffer.from(data,'base64'));
    await p.screenshot({path:'review/'+kind+i+'.jpg',scale:'css',quality:89});
  }
  await p.close();
}
}finally{await browser.close()}
})();
