import { resolveCommittee } from "./committees.ts";
import type { Member } from "./types";

export function normalizeAcademicId(value: string) {
  return value.trim().replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776));
}
export function validAcademicId(value: unknown): value is string {
  return typeof value === "string" && /^\d{9}$/.test(normalizeAcademicId(value));
}
export interface MemberRecord {
  name: string;
  academic_id: string;
  committee: string;
  committee_code: string;
  seat_number: string | number;
}
export function toMember(record: MemberRecord): Member {
  if (!record || !validAcademicId(record.academic_id) ||
      [record.name, record.committee, record.committee_code].some(value => typeof value !== "string" || !value.trim()) ||
      !["string", "number"].includes(typeof record.seat_number) || !String(record.seat_number).trim()) {
    throw new Error("Invalid member response");
  }
  const committee = resolveCommittee(record.committee_code, record.committee);
  if (!committee) throw new Error("Unknown member section");
  return { name: record.name, englishName: record.name, academicId: normalizeAcademicId(record.academic_id),
    committee: committee.code, committeeLabel: committee.arabic, seat: String(record.seat_number), season: "2026/2027" };
}
export async function lookupMember(academicId: string): Promise<Member> {
  const response = await fetch("/api/members/lookup", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ academic_id: normalizeAcademicId(academicId) }), cache: "no-store",
  });
  if (!response.ok) throw new Error(response.status === 404 ? "notFound" : response.status === 400 ? "invalidId" : "lookupError");
  return toMember(await response.json());
}
