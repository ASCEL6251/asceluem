const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1205-35-0_26.1205.35.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
    await page.goto('http://127.0.0.1:4321/');
    await page.waitForFunction(()=>typeof draw==='function');
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:3});
    const gesture=async(dir)=>{
            for(let swipe=0;swipe<5;swipe++){
        const first=dir<0?675:199;
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:250,y:first}]});
        for(let i=1;i<=18;i++){
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:250,y:first+dir*i*26}]});
        }
        await new Promise(resolve=>setTimeout(resolve,140));
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }
      await page.waitForFunction(()=>Math.abs(target-progress)<.003);
      return await page.evaluate(()=>({progress,scrollY,part:active,width:canvas.width,height:canvas.height}));
    };
    const down=await gesture(-1);
    const up=await gesture(1);
    console.log({down,up});
    assert(down.progress>.85);
    assert(up.progress<.1);
    assert.equal(await page.evaluate(()=>canvas.getContext('webgl2').getError()),0);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

