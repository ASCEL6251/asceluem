const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1205-35-0_26.1205.35.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
(async()=>{
let browser=await chromium.launch({channel:'msedge'});
try{
for(let [width,height] of [[390,844],[1366,768],[320,568],[844,390]]) {
let p=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
p.setDefaultTimeout(5000);
p.on('pageerror',e=>console.error(e));
await p.goto('http://127.0.0.1:4321/');
await p.waitForFunction(()=>bitmaps.size>=6);
await p.screenshot({path:'review/new'+width+'.jpg'});
if(width>360 && height>500){
 for (const stage of [0,1])console.log(width,stage,await p.evaluate(async(stage)=>{
 let frames=[],miss=0;let t=performance.now(),prev;
 await new Promise(resolve=>requestAnimationFrame(function run(now){
  let pos=(now-t)/6000;
  if(prev)frames.push(now-prev);
  if(!bitmaps.has(queue[0]))miss++;
  prev=now;scrollTo(0,(stage ? 1-Math.min(1,pos) : Math.min(1,pos))*distance);
  if(pos>1)resolve();else requestAnimationFrame(run);
 },stage));
 return {type,total:frames.length,p95:frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)],miss,errors:failed.size,progress}
 },stage));
 await p.evaluate(()=>scrollTo(0,distance));await p.click('#replay');
 await p.click('#watch');
 await p.waitForFunction(()=>film.currentTime>0);
 await p.keyboard.press('Escape');
 await p.waitForFunction(()=>film.paused);
}
await p.click('#open');
await p.click('#menu [aria-label=Residences]');
await p.waitForFunction(()=>active===2);
await p.screenshot({path:'review/newr'+width+'.jpg'});
await p.evaluate(()=>scrollTo(0,distance*.32));
await p.waitForFunction(()=>active===1);
await p.emulateMedia({reducedMotion:'reduce'});
await p.click('#home');
console.log(width,await p.evaluate(()=>[motion.matches,document.body.scrollWidth,failed.size]));
await p.close();
}
}finally{await browser.close()}
})();

