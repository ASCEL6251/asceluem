const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1205-35-0_26.1205.35.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"msedge"});
 try{
  for(const [width,height,forceFallback] of [[390,844,false],[1366,768,false],[320,568,true],[844,390,true]]){
   const phone=width<=390;
   const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone});
   const errors=[];
   page.on("pageerror",error=>errors.push(error.message));
   if(forceFallback)await page.addInitScript(()=>{window.VideoDecoder=undefined});
   await page.goto("http://127.0.0.1:4321/");
   await page.waitForFunction(()=>bitmaps.size>=6);
   if(phone) await page.screenshot({path:"review/final"+width+".jpg"});
   assert.equal(await page.evaluate(()=>type),forceFallback?"w":"a");
   const dimensions=await page.evaluate(()=>[document.body.scrollWidth, canvas.width/canvas.height]);
   assert.equal(dimensions[0],width);
   if(phone)assert.ok(dimensions[1]>1.7);
   for(const backwards of [false,true]){
    const stats=await page.evaluate(backwards=>new Promise(resolve=>{
     let start=performance.now(), last=start, frames=[],missing=0;
     const positions=new Set();
     requestAnimationFrame(function step(now){
      const fraction=Math.min(1,(now-start)/5000);
      scrollTo(0,(backwards?1-fraction:fraction)*distance);
      positions.add(active);
      if(fraction<1){
       frames.push(now-last);
       if(!bitmaps.has(queue[0]))missing++;
       last=now;
       requestAnimationFrame(step);
      }else{
       frames.sort((a,b)=>a-b);
       resolve({fps:frames.length/5,p95:Math.round(frames[Math.floor(frames.length*.95)]),missing,chapters:positions.size});
      }
     });
    }),backwards);
    console.log(width,forceFallback?"webp":"video",backwards?"up":"down",stats);
    assert.equal(stats.chapters,4);
    await page.waitForFunction(pos=>Math.abs(progress-pos)<.01,backwards?0:4);
   }
   await page.click("#open");
   await page.click("#menu [aria-label='Residences']");
   await page.waitForFunction(()=>active===2);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.click("#home");
   await page.waitForFunction(()=>active===0 && motion.matches);
   await page.click("#watch");
   await page.waitForFunction(()=>film.currentTime>0);
   await page.keyboard.press("Escape");
   await page.waitForFunction(()=>film.paused);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
