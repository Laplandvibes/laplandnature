import { chromium } from 'playwright-core';
const PREV='https://uusi-ilme.laplandnature.pages.dev';
const langs=[['fi','/fi/'],['en','/'],['de','/de/'],['ja','/ja/']];
const widths=[390,1280];
const browser=await chromium.launch({channel:'chrome'});
let bad=0; const log=(ok,...a)=>{if(!ok)bad++;console.log(ok?'OK  ':'VIKA',...a)};
for(const width of widths) for(const [lang,path] of langs){
  const ctx=await browser.newContext({viewport:{width,height:width<700?844:900},isMobile:width<700,hasTouch:width<700,locale:lang==='fi'?'fi-FI':lang==='de'?'de-DE':lang==='ja'?'ja-JP':'en-US'});
  const page=await ctx.newPage();
  const calls=[];
  await page.route('https://laplandnature.com/**', async route => {
    try { const resp=await route.fetch({url:route.request().url().replace('https://laplandnature.com',PREV)}); await route.fulfill({response:resp}); }
    catch(e){ await route.abort(); }
  });
  await page.route('**/*turnstile*', route => route.fulfill({status:200,contentType:'application/javascript',body:"window.turnstile={render:function(el,o){setTimeout(function(){o.callback&&o.callback('tok')},30);return 'w'},reset:function(){},remove:function(){}};"}));
  await page.route('**/functions/v1/send-contact-email', route => { calls.push(route.request().postData()); route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}); });
  await page.addInitScript(()=>{window.turnstile={render:function(el,o){setTimeout(function(){o.callback&&o.callback('tok')},30);return 'w'},reset:function(){},remove:function(){}};});
  try{
    await page.goto('https://laplandnature.com'+path,{waitUntil:'load',timeout:45000});
    await page.waitForSelector('.lvf-laki button',{timeout:20000});
    await page.locator('.lvf-laki button').last().click();
    await page.waitForSelector('[role=dialog]',{timeout:5000});
    await page.fill('#cf-name','Koe');
    await page.fill('#cf-email','vaara');
    await page.fill('#cf-message','Testiviesti');
    await page.click('[role=dialog] button[type=submit]');
    await page.waitForSelector('[role=dialog] [role=alert]',{timeout:3000});
    const alerts=await page.locator('[role=dialog] [role=alert]').allInnerTexts();
    log(calls.length===0 && alerts.length===1 && alerts[0].length>5, lang,width,'yhteydenotto virhe',JSON.stringify(alerts).slice(0,100));
    await page.locator('[role=dialog] button[aria-label]').first().click();
    await page.waitForSelector('[role=dialog]',{state:'detached'});
    await page.locator('.lvf-laki button').last().click();
    await page.waitForSelector('[role=dialog]');
    const nv=await page.inputValue('#cf-name'), mv=await page.inputValue('#cf-message');
    log(nv==='Koe'&&mv==='Testiviesti',lang,width,'luonnos sailyy');
    await page.fill('#cf-email','koe@example.com');
    await page.click('[role=dialog] button[type=submit]');
    await page.waitForSelector('[role=dialog] form',{state:'detached',timeout:6000});
    const txt=await page.locator('[role=dialog]').innerText();
    log(calls.length===1 && txt.length>5, lang,width,'yhteydenotto kiitos',JSON.stringify(txt.slice(0,50)));
  }catch(e){ log(false,lang,width,'poikkeus',String(e).slice(0,160)); }
  await ctx.close();
}
await browser.close(); console.log(`TULOS ${bad} vikaa`); process.exit(bad?1:0);
