import { test } from "node:test";
import assert from "node:assert/strict";
import jsQR from "jsqr";
import { membershipQr, verificationUrl } from "./membership-qr.ts";
import { verifyMember } from "./verify-member.ts";

test("QR codes decode to the member's same-site verification URL only", () => {
  for (const seat of ["MD-001", "B-042"]) {
    const qr = membershipQr("https://sports.example.com", seat);
    for (const target of [88, 216]) {
      const scale = Math.floor(target / qr.size), width = qr.size * scale;
      const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
      for (const [x,y] of qr.cells) {
        for (let dy=0;dy<scale;dy++) for (let dx=0;dx<scale;dx++) {
          const index = ((y*scale+dy)*width+x*scale+dx)*4;
          pixels[index]=22; pixels[index+1]=45; pixels[index+2]=28;
        }
      }
      assert.equal(jsQR(pixels,width,width)?.data, `https://sports.example.com/verify/${seat}`);
    }
  }
  assert.equal(verificationUrl("https://sports.example.com/", "MD-001"), "https://sports.example.com/verify/MD-001");
  assert.throws(() => verificationUrl("javascript:alert(1)", "MD-001"));
});

test("verification queries only seat number and returns only the public fields", async t => {
  const oldUrl=process.env.SUPABASE_URL, oldKey=process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_URL="https://example.supabase.co";
  process.env.SUPABASE_SECRET_KEY="test-server-key";
  t.after(() => {
    if(oldUrl===undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL=oldUrl;
    if(oldKey===undefined) delete process.env.SUPABASE_SECRET_KEY; else process.env.SUPABASE_SECRET_KEY=oldKey;
  });
  const member={name:"عضو اختبار",committee:"لجنة الإعلام",seat_number:"MD-001"};
  let calls=0, status=200, payload: unknown=[{...member,academic_id:"123456789"}], throws=false;
  t.mock.method(globalThis,"fetch",async (input: string | URL | Request, init?: RequestInit) => {
    calls++;
    const url=new URL(typeof input==="string"?input:input instanceof URL?input.href:input.url);
    assert.equal(url.pathname,"/rest/v1/members");
    assert.equal(url.searchParams.get("select"),"name,committee,committee_code,seat_number,role");
    assert.equal(url.searchParams.get("seat_number"),"eq.MD-001");
    assert.equal(url.searchParams.has("academic_id"),false);
    assert.equal(init?.cache,"no-store");
    if(throws) throw new Error("private network details");
    return new Response(JSON.stringify(payload),{status,headers:{"Content-Type":"application/json"}});
  });
  for(const seat of ["451204002","", "../MD-001", "MD-001?academic_id=451204002", "MD-001'", "A".repeat(100)]) {
    assert.deepEqual(await verifyMember(seat),{status:"not-found"});
  }
  assert.equal(calls,0);
  assert.deepEqual(await verifyMember("MD-001"),{status:"found",member});
  for (const role of ['رئيسة النادي', 'مسؤولة تنسيق الفعاليات والبرامج الرياضية', null, '', undefined]) {
    payload=[{...member,committee:'الهيكلة الإدارية',committee_code:'A',role,academic_id:'123456789'}];
    const result=await verifyMember('MD-001');
    assert.equal(result.status,'found');
    if(result.status==='found') {
      assert.equal(result.member.role,role?.trim()?role:null);
      assert.equal(result.member.committee_code,'A');
      assert.equal('academic_id' in result.member,false);
    }
  }
  payload=[{...member,committee_code:'F',role:'private role'}];
  const regular=await verifyMember('MD-001');
  if(regular.status==='found') assert.equal('role' in regular.member,false);
  else assert.fail('Regular member verification failed');
  payload=[];
  assert.deepEqual(await verifyMember("MD-001"),{status:"not-found"});
  payload=[member,member];
  assert.deepEqual(await verifyMember("MD-001"),{status:"unavailable"});
  status=500;payload={message:"private database details"};
  assert.deepEqual(await verifyMember("MD-001"),{status:"unavailable"});
  throws=true;
  assert.deepEqual(await verifyMember("MD-001"),{status:"unavailable"});
  delete process.env.SUPABASE_SECRET_KEY;
  const previousCalls=calls;
  assert.deepEqual(await verifyMember("MD-001"),{status:"unavailable"});
  assert.equal(calls,previousCalls);
});
