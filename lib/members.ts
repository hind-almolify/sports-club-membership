import type { Member } from "./types";
export type { Member } from "./types";
export { committees } from "./committees.ts";
// Local demo data. This repository boundary can later use a backend.
export const members: Member[] = [{ name: "شوق العتيبي", englishName: "Shouq Al-Otaibi", academicId: "442013456", committee: "D", seat: "D-024", season: "2026/2027" }];
export function normalizeAcademicId(value: string) { return value.trim().replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776)); }
export function findMember(value: string) { return members.find(member => member.academicId === normalizeAcademicId(value)); }
