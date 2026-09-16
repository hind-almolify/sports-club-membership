import { committees, resolveCommittee } from './committees.ts';
import { isSectionAPass } from './section-a-pass.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAcademicId, validAcademicId, toMember } from './members.ts';
import { POST } from '../app/api/members/lookup/route.ts';

const record = { name: 'عضو اختبار', academic_id: '123456789', committee: 'لجنة الاختبار', committee_code: 'B', seat_number: 'B-042' };
const request = (value: unknown) => new Request('http://localhost/api/members/lookup', { method: 'POST', body: JSON.stringify(value), headers: { 'Content-Type': 'application/json' } });

test('normalizes Arabic and Persian academic IDs and rejects malformed input', () => {
  assert.equal(normalizeAcademicId(' ١٢٣٤٥٦٧٨٩ '), '123456789');
  assert.equal(normalizeAcademicId('۱۲۳۴۵۶۷۸۹'), '123456789');
  for (const value of [null, 123456789, '', '12345678', '1234567890', 'abc', '123 456789']) assert.equal(validAcademicId(value), false);
  assert.equal(validAcademicId(' ١٢٣٤٥٦٧٨٩ '), true);
});
test('maps database names, committee code and seat without demo data', () => {
  assert.deepEqual(toMember(record), { name: record.name, englishName: record.name, academicId: record.academic_id, committee: 'B', committeeCode: 'B', committeeLabel: committees[1].arabic, seat: 'B-042', season: '2026/2027' });
  assert.equal(toMember({ ...record, seat_number: 42 }).seat, '42');
  assert.throws(() => toMember({ ...record, committee: '' }));
});
test('lookup validates before querying and handles Supabase results safely', async t => {
  // Dummy credentials exist only in this test process; .env.local is never loaded or changed.
  const oldUrl = process.env.SUPABASE_URL, oldKey = process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'test-server-key';
  t.after(() => {
    if (oldUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = oldUrl;
    if (oldKey === undefined) delete process.env.SUPABASE_SECRET_KEY; else process.env.SUPABASE_SECRET_KEY = oldKey;
  });
  let calls = 0, status = 200, payload: unknown = [record];
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request) => {
    calls++;
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    assert.equal(url.pathname, '/rest/v1/members');
    assert.equal(url.searchParams.get('academic_id'), 'eq.123456789');
    assert.equal(url.searchParams.get('select'), 'name,academic_id,committee,committee_code,seat_number,role');
    return new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });
  });
  for (const body of [{}, null, { academic_id: 123456789 }, { academic_id: 'bad' }]) assert.equal((await POST(request(body))).status, 400);
  assert.equal((await POST(new Request('http://localhost', { method: 'POST', body: '{' }))).status, 400);
  assert.equal(calls, 0);
  const found = await POST(request({ academic_id: ' ١٢٣٤٥٦٧٨٩ ' }));
  assert.equal(found.status, 200);
  assert.equal(found.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await found.json(), { ...record, committee: committees[1].arabic });
  for (const role of ['رئيسة النادي', 'مسؤولة تنسيق الفعاليات والبرامج الرياضية', null, '', '   ']) {
    payload = [{ ...record, committee_code: 'A', committee: committees[0].arabic, role }];
    const response = await POST(request({ academic_id: record.academic_id }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.role, role?.trim() ? role : null);
    assert.equal(isSectionAPass(toMember(result)), true);
  }
  payload = [];
  assert.equal((await POST(request({ academic_id: record.academic_id }))).status, 404);
  payload = [record, record];
  assert.equal((await POST(request({ academic_id: record.academic_id }))).status, 500);
  status = 400; payload = { message: 'private database details', details: 'sensitive', code: 'XX000' };
  const failed = await POST(request({ academic_id: record.academic_id }));
  assert.equal(failed.status, 500);
  assert.equal((await failed.text()).includes('private'), false);
  delete process.env.SUPABASE_SECRET_KEY;
  const previousCalls = calls;
  assert.equal((await POST(request({ academic_id: record.academic_id }))).status, 500);
  assert.equal(calls, previousCalls);
});

test('all six sections preserve seats and resolve bilingual official names', () => {
 assert.equal(committees.length, 6);
 assert.equal(new Set(committees.map(c => c.code)).size, 6);
 assert.equal(new Set(committees.map(c => c.angle)).size, 6);
 for (const section of committees) {
  const seat = section.code + '-042';
  const member = toMember({ ...record, committee_code: section.code, committee: section.arabic, seat_number: seat });
  assert.equal(member.committee, section.code);
  assert.equal(member.committeeLabel, section.arabic);
  assert.equal(member.seat, seat);
  assert.equal(resolveCommittee('legacy', section.name), section);
  assert.equal(resolveCommittee('legacy', section.arabic), section);
 }
 assert.throws(() => toMember({ ...record, committee_code: 'unknown' }));
 assert.equal(toMember({ ...record, committee_code: 'MD', committee: committees[5].arabic, seat_number: 'MD-001' }).seat, 'MD-001');
});

test('roles remain exact database text and do not grant regular members a Section A pass', () => {
 for (const role of [undefined, null, '', '   ', '  رئيسة النادي  ', 'مسؤولة تنسيق الفعاليات والبرامج الرياضية']) {
  const member=toMember({...record, committee_code:'A', committee:committees[0].arabic,role});
  assert.equal(member.role, role === undefined ? undefined : role?.trim() ? role : null);
  assert.equal(isSectionAPass(member),true);
 }
 assert.equal(isSectionAPass(toMember({...record,role:'رئيسة النادي'})),false);
 assert.equal(isSectionAPass(toMember({...record,committee:committees[0].arabic,committee_code:'B'})),false);
 assert.equal(isSectionAPass({committee:'A',committeeLabel:committees[1].arabic}),false);
});
