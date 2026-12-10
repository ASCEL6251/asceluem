const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1208-852-0_26.1208.852.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await page.goto('http://127.0.0.1:4322/');
  await page.locator('#scene').waitFor();
  const sample=phase=>page.evaluate(phase=>{
    scrollTo(0,document.querySelector('#distance').offsetHeight*phase/6);
  },phase);
  const values=()=>page.locator('#copy > *').evaluateAll(els=>els.map(el=>Number(el.style.opacity)));
  await sample(1.11);
  await page.waitForFunction(()=>document.querySelector('#copy').dataset.part==='1' && Number(document.querySelector('#copy p').style.opacity)>.1);
  await page.waitForTimeout(450);
  const first=await values();
  assert.ok(first[0]>first[1] && first[1]>first[2] && first[2]>0);
  await sample(1.5);
  await page.waitForFunction(()=>document.querySelector('#copy p').style.opacity==='1');
  await sample(1.11);
  await page.waitForTimeout(900);
  const reverse=await values();
  assert.ok(reverse.every((n,i)=>Math.abs(n-first[i])<.02));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>[...document.querySelector('#copy').children].every(el=>el.style.opacity==='1' && !el.style.transform));
  console.log('Stagger verified in both directions; reduced motion disables it.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
