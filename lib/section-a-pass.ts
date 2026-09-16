import { committees } from "./committees.ts";
import type { Member } from "./types";

export function isSectionAPass(member: Pick<Member, "committee" | "committeeLabel" | "committeeCode">) {
 return (member.committeeCode ?? member.committee) === "A" && member.committee === "A" && member.committeeLabel === committees.find(c => c.code === "A")?.arabic;
}
// Preserve database text exactly; whitespace-only and invalid values are absent.
export function memberRole(value: unknown): string | null {
 return typeof value === "string" && value.trim() ? value : null;
}
