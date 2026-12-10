const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1208-852-0_26.1208.852.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
const assert=require('node:assert/strict');
const url='http://127.0.0.1:4322/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  for(const [width,height,fallback] of [[390,844,false],[1366,768,false],[320,568,true]]){
   const mobile=width<500;
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.url().startsWith(url) && r.status()>=400)errors.push(r.status()+' '+r.url())});
   if(fallback)await page.addInitScript(()=>{
     const original=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...args){
       return type==='webgl2'?null:original.call(this,type,...args);
     };
   });
   await page.goto(url);
   if(!fallback)await page.locator('#scene').waitFor({state:'visible'});
   else await page.locator('#backdrop img').first().waitFor({state:'visible'});
   assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
   await page.click('#open');
   assert.equal(await page.locator('#menu h2').evaluate(el=>getComputedStyle(el).fontFamily),'system-ui, sans-serif');
   assert.ok(!(await page.locator('#menu').innerText()).includes('Illustrated campus tour'));
   await page.locator('#menu button[aria-label="Main building"]').click();
   await page.locator('h1').filter({hasText:'Main building'}).waitFor();
   await page.click('#home');
   await page.locator('h1').filter({hasText:'UEM Jaipur'}).waitFor();
   for(const reverse of [false,true]){
    const result=await page.evaluate(reverse=>new Promise(resolve=>{
     const began=performance.now(), distance=document.getElementById('distance').offsetHeight;
     const labels=new Set(), gaps=[];
     let previous=began;
     requestAnimationFrame(function tick(now){
      const t=Math.min((now-began)/5000,1);
      scrollTo(0,distance*(reverse?1-t:t));
      labels.add(document.querySelector('footer button.active')?.getAttribute('aria-label'));
      if(t===1){
       gaps.sort((a,b)=>a-b);
       resolve({chapters:labels.size,fps:gaps.length/5,p95:Math.round(gaps[Math.floor(gaps.length*.95)])});
       return;
      }
      gaps.push(now-previous);
      previous=now;
      requestAnimationFrame(tick);
     });
    }),reverse);
    console.log(width,reverse?'up':'down',result);
    assert.equal(result.chapters,6);
    await page.locator(reverse?'#hint':'#replay').waitFor();
   }
   if(width===390){
    const cdp=await page.context().newCDPSession(page);
    for(const dir of [-1,1]){
      const first=dir<0?673:201;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:230,y:first}]});
      for(let n=1;n<=20;n++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:230,y:first+n*dir*22}]});
      await page.waitForTimeout(150);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert.ok(await page.evaluate(dir=>dir<0?scrollY>250:scrollY<100,dir));
    }
   }
   await page.click('#watch');
   await page.waitForFunction(()=>document.querySelector('video').currentTime>0);
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>document.querySelector('video').paused);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.click('#open');
   await page.locator('#menu button[aria-label="Panorama"]').click();
   await page.locator('h1').filter({hasText:'Campus panorama'}).waitFor();
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

