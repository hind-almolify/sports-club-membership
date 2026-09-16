import type { Committee, Language } from "./types";
// Code is the stable section/zone ID. Equal zones; leadership is centered in the upper main stand.
// Angles run clockwise from the right and control the map independently of list order.
export const committees: Committee[] = [
 { code: "A", name: "Administrative Structure", arabic: "الهيكلة الإدارية", angle: 270, stand: "main" },
 { code: "B", name: "Sports Events Committee", arabic: "لجنة الفعاليات الرياضية", angle: -30 },
 { code: "C", name: "Sports Programs Committee", arabic: "لجنة البرامج الرياضية", angle: 30 },
 { code: "D", name: "Public Relations Committee", arabic: "لجنة العلاقات العامة", angle: 90 },
 { code: "E", name: "Sports Events & Programs Coordination Committee", arabic: "لجنة تنسيق الفعاليات والبرامج الرياضية", angle: 150 },
 { code: "F", name: "Media Committee", arabic: "لجنة الإعلام", angle: 210 },

];
export const committeeName = (committee: Committee, language: Language) => language === "ar" ? committee.arabic : committee.name;
// Resolve official names before legacy codes, preserving existing seat identifiers.
export function resolveCommittee(code: string, name = "") {
 return committees.find(c => c.arabic === name.trim() || c.name.toLowerCase() === name.trim().toLowerCase())
   ?? committees.find(c => c.code === code.trim().toUpperCase());
}
