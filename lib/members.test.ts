import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findMember, normalizeAcademicId, committees } from './members.ts';
test('finds the requested member and assigned committee', () => {
 const member = findMember('442013456');
 assert.equal(member?.name, 'شوق العتيبي');
 assert.equal(member?.seat, 'D-024');
 assert.equal(committees.find(c => c.code === member?.committee)?.arabic, 'التطوير - الساعات التطوعية');
 assert.equal(member?.season, '2026/2027');
});
test('accepts Arabic and Persian numerals with surrounding whitespace', () => {
 assert.equal(normalizeAcademicId(' ٤٤٢٠١٣٤٥٦ '), '442013456');
 assert.equal(findMember('۴۴۲۰۱۳۴۵۶')?.seat, 'D-024');
});
test('unknown and malformed IDs do not match a member', () => {
 for (const id of ['', '123456789', '44201345', '4420134560', 'abc', '442 013456']) assert.equal(findMember(id), undefined);
});
