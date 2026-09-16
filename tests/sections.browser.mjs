import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { committees } from '../lib/committees.ts';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors=[];
try {
 for (const width of [1440,768,390,320]) {
  const page=await browser.newPage({viewport:{width,height:1000}});
  page.on('pageerror', error=>errors.push(error.message));
  let section=committees[0];
  await page.route('**/api/members/lookup', route=>route.fulfill({json:{name:'عضو اختبار',academic_id:'123456789',committee:section.arabic,committee_code:section.code,seat_number:section.code+'-042'}}));
  for (const current of committees) {
   section=current;
   await page.goto('http://localhost:3000');
   await page.waitForLoadState('networkidle');
   await page.getByRole('button',{name:'ابحث عن مقعدك',exact:true}).click();
   await page.locator('input').fill('١٢٣٤٥٦٧٨٩');
   await page.getByRole('button',{name:'ابحث عن عضويتك',exact:true}).click();
   await page.locator('.section-detail h2').waitFor();
   assert.equal(await page.locator('.section-detail h2').innerText(),section.arabic);
   assert.equal(await page.locator('.stadium-section').count(),6);
   assert.equal(await page.locator('.assigned-section').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.main-stand-architecture').count(),1);
   for(const zone of committees){
    await page.locator('.stadium-section').filter({has:page.locator('title',{hasText:zone.arabic})}).click();
    assert.equal(await page.locator('.section-detail h2').innerText(),zone.arabic);
   }
   await page.locator('.committee-list button.own').click();
   if(section.code==='A' && [1440,390].includes(width)) await page.screenshot({path:`tests/section-a-${width}.png`,fullPage:true});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'section overflow '+width);
   await page.getByRole('button',{name:'ادخل قسمك'}).click();
   const seat=page.locator('button.seat-hit-area');
   const box=await seat.boundingBox();assert.ok(box.width>=44&&box.height>=44);
   await seat.click();
   assert.equal(await page.locator(section.code==='A'?'.pass-section strong':'.ticket-committee').innerText(),section.arabic);
   assert.equal(await page.locator(section.code==='A'?'.pass-seat':'.ticket-number').innerText(),section.code+'-042');
   if(section.code!=='A')assert.ok((await page.locator('.membership-ticket').innerText()).includes('123456789'));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ticket overflow '+width);
   await page.getByRole('button',{name:'English',exact:true}).click();
   assert.equal(await page.locator(section.code==='A'?'.pass-section span':'.ticket-committee').innerText(),section.name);
   assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'English overflow '+width);
   if(section.code==='E'&&width===390){
    const downloadPromise=page.waitForEvent('download');await page.locator('.ticket-actions .primary').click();
    const download=await downloadPromise;assert.equal(await download.failure(),null);
    await download.saveAs('tests/coordination-ticket.png');
   }
  }
  console.log(`PASS: all six sections, Arabic/English, seat → ticket, no overflow at ${width}px`);
  await page.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: no browser runtime errors');
}finally{await browser.close();}

