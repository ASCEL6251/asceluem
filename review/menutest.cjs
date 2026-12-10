const {chromium}=require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1205-35-0_26.1205.35.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try{
const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
await page.goto('http://127.0.0.1:4321/');
await page.click('#open');
const menu=await page.locator('#menu').evaluate(el=>({
  font:getComputedStyle(el.querySelector('button.chapter')).fontFamily,
  titleFont:getComputedStyle(el.querySelector('h2')).fontFamily,
  element:el.innerText, width:el.scrollWidth
}));
if(menu.element.includes('Illustrated campus tour')||!menu.font.startsWith('system-ui')||!menu.titleFont.startsWith('system-ui')||menu.width>320)throw Error(JSON.stringify(menu));
await page.screenshot({path:'review/menu-layout.jpg'});
console.log('Menu labels, font, and mobile width verified');
}finally{await browser.close()}
})();
