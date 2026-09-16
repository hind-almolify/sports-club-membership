import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { committees } from '../lib/committees.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const roles=['رئيسة النادي','مسؤولة تنسيق الفعاليات والبرامج الرياضية',null,undefined,'','   ','منصب عضو عادي'];
const fixtures=roles.map((role,i)=>({name:'عضو اختبار',academic_id:String(123456780+i),committee:committees[i===6?1:0].arabic,committee_code:i===6?'B':'A',seat_number:(i===6?'B':'A')+'-0'+(i+1),role}));
const requests=[];
const db=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');requests.push(url);
 const academic=url.searchParams.get('academic_id')?.slice(3),seat=url.searchParams.get('seat_number')?.slice(3);
 const member=fixtures.find(m=>academic?m.academic_id===academic:m.seat_number===seat);
 res.setHeader('Content-Type','application/json');res.end(JSON.stringify(member?[member]:[]));
});
await new Promise(resolve=>db.listen(4311,'127.0.0.1',resolve));
// Isolated production server: dummy credentials and a local test database only.
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3102'],{env:{...process.env,SUPABASE_URL:'http://127.0.0.1:4311',SUPABASE_SECRET_KEY:'test-only-key'},stdio:'pipe',windowsHide:true});
let logs='';app.stdout.on('data',d=>logs+=d);app.stderr.on('data',d=>logs+=d);
let browser;
try {
 for(let i=0;i<80;i++){try{const r=await fetch('http://localhost:3102');if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));if(i===79)throw new Error(logs);}
 browser=await chromium.launch({channel:'chrome',headless:true});
 await mkdir('tests/pass-artifacts',{recursive:true});
 const errors=[];
 for(const width of (process.env.TEST_WIDTHS || '1440,768,320').split(',').map(Number)){
  const page=await browser.newPage({viewport:{width,height:1000}});page.on('pageerror',e=>errors.push(e.message));
  for(const [index,member] of fixtures.entries()){
   await page.goto('http://localhost:3102');await page.waitForLoadState('networkidle');
   await page.getByRole('button',{name:'ابحث عن مقعدك',exact:true}).click();await page.locator('input').fill(member.academic_id);
   await page.getByRole('button',{name:'ابحث عن عضويتك',exact:true}).click();await page.getByRole('button',{name:'ادخل قسمك'}).click();await page.locator('button.seat-hit-area').click();
   const vip=index!==6;
   await page.locator(vip?'.section-a-pass':'.membership-ticket').waitFor();
   assert.equal(await page.locator('.section-a-pass').count(),vip?1:0);assert.equal(await page.locator('.membership-ticket').count(),vip?0:1);
   assert.equal(await page.locator('.pass-role').count(),vip&&member.role?.trim()?1:0);
   if(vip&&member.role?.trim())assert.equal(await page.locator('.pass-role').textContent(),member.role);
   assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'RTL overflow');
   if(index===1&&[1440,320].includes(width))await page.screenshot({path:`tests/pass-artifacts/vip-ar-${width}.png`,fullPage:true});
   if(index===2&&width===320)await page.screenshot({path:'tests/pass-artifacts/vip-no-role.png',fullPage:true});
   if(index===6&&width===320)await page.screenshot({path:'tests/pass-artifacts/regular.png',fullPage:true});
   for(const language of ['ar','en']){
    if(language==='en')await page.getByRole('button',{name:'English',exact:true}).click();
    if(vip&&member.role?.trim())assert.equal(await page.locator('.pass-role').textContent(),member.role);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'language overflow');
    if(width===320&&[1,2,6].includes(index)){
     const pending=page.waitForEvent('download');await page.locator('.ticket-actions .primary').click();const download=await pending;assert.equal(await download.failure(),null);await download.saveAs(`tests/pass-artifacts/export-${index}-${language}.png`);
    }
   }
   await page.goto('http://localhost:3102/verify/'+member.seat_number);await page.locator('dl').waitFor();
   const publicText=await page.locator('dl').innerText();assert.ok(publicText.includes(member.name));assert.ok(!publicText.includes(member.academic_id));
   if(vip&&member.role?.trim())assert.ok(publicText.includes(member.role));
   if(!vip)assert.ok(!publicText.includes(member.role));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'verification overflow');
   if(index===1&&width===320)await page.screenshot({path:'tests/pass-artifacts/verification.png',fullPage:true});
  }
  console.log(`PASS ${width}px: A roles, long/null/undefined/empty/whitespace, regular B, RTL/English, lookup → section → seat → pass → verification`);await page.close();
 }
 assert.deepEqual(errors,[]);
 assert.ok(requests.every(url=>url.searchParams.get('select')?.includes('role')));
 assert.ok(requests.filter(url=>url.searchParams.has('seat_number')).every(url=>!url.searchParams.get('select').includes('academic_id')));
 console.log('PASS: browser errors absent; roles fetched through actual API; public verification excludes academic IDs; Arabic/English PNG downloads');
}finally{await browser?.close();app.kill();await new Promise(resolve=>db.close(resolve));}
