import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { committees } from '../lib/committees.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3104'],{stdio:'pipe',windowsHide:true});
let logs='';app.stdout.on('data',d=>logs+=d);app.stderr.on('data',d=>logs+=d);
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://localhost:3104')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));if(i===79)throw new Error(logs);}
 browser=await chromium.launch({channel:'chrome',headless:true});await mkdir('tests/seat-artifacts',{recursive:true});
 const errors=[];
 for(const width of [1440,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1000}});page.on('pageerror',e=>errors.push(e.message));
  let fixture;
  await page.route('**/api/members/lookup',route=>route.fulfill({json:fixture}));
  for(const [index,section] of [committees[0],...committees].entries()){
   const seat=section.code+'-'+(index===0?'001':'027');
   fixture={name:'عضو اختبار',academic_id:'123456789',committee:section.arabic,committee_code:section.code,seat_number:seat};
   await page.goto('http://localhost:3104');await page.waitForLoadState('networkidle');
   await page.getByRole('button',{name:'ابحث عن مقعدك',exact:true}).click();await page.locator('input').fill(fixture.academic_id);await page.getByRole('button',{name:'ابحث عن عضويتك',exact:true}).click();
   await page.getByRole('button',{name:'ادخل قسمك'}).click();
   const photo=page.locator('.seat-photograph'),img=photo.locator(':scope > img'),button=photo.locator('button.seat-hit-area');
   await img.evaluate(async image=>{await image.decode()});
   const main=section.code==='A';
   assert.ok((await img.getAttribute('src')).includes(main?'vip-main-stand-seat.png':'stadium-seats.webp'));
   assert.equal(await photo.locator('.seat-plaque').innerText(),seat);
   assert.equal(await photo.locator('.seat-plaque').getAttribute('dir'),'ltr');
   assert.equal(await photo.locator('.neighbor-number').count(),main?0:2);
   assert.ok((await button.getAttribute('aria-label')).includes(seat));
   const frame=await photo.boundingBox(),hit=await button.boundingBox(),plaque=await photo.locator('.seat-plaque').boundingBox();
   assert.ok(hit.width>44&&hit.height>44);
   if(main){
    assert.ok(Math.abs(plaque.x+plaque.width/2-frame.x-frame.width/2)<2);
    assert.ok((plaque.y+plaque.height/2-frame.y)/frame.height>.88);
    assert.ok((plaque.y+plaque.height/2-frame.y)/frame.height<.94);
    if(width<=700)assert.ok(Math.abs(frame.width/frame.height-1)<.01);
    await button.hover();assert.ok(await button.evaluate(el=>getComputedStyle(el).borderColor!=='transparent'));
   }
   await page.mouse.move(0,0);
   if(main&&index===0)await photo.screenshot({path:`tests/seat-artifacts/main-stand-${width}.png`});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.getByRole('button',{name:'English',exact:true}).click();
   assert.equal(await photo.locator('.seat-plaque').innerText(),seat);assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
   if(main&&index===1){await button.focus();await page.keyboard.press('Enter');}else await button.click();
   await page.locator(main?'.section-a-pass':'.membership-ticket').waitFor();
   assert.equal(await page.locator(main?'.pass-seat':'.ticket-number').innerText(),seat);
  }
  console.log(`PASS ${width}px: two dynamic A seats, original B–F visuals, Arabic/English, centered plaque, pointer/keyboard → existing tickets`);
  await page.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: no browser runtime errors');
}finally{await browser?.close();app.kill();}
