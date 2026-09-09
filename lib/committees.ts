import type { Committee, Language } from "./types";
// Update this single list when official committee names are provided.
export const committees: Committee[] = [
 { code: "A", name: "Committee 1", arabic: "لجنة 1", official: false },
 { code: "B", name: "Committee 2", arabic: "لجنة 2", official: false },
 { code: "C", name: "Committee 3", arabic: "لجنة 3", official: false },
 { code: "D", name: "Development & Volunteer Hours", arabic: "التطوير - الساعات التطوعية", official: true },
 { code: "E", name: "Committee 4", arabic: "لجنة 4", official: false },
 { code: "F", name: "Committee 5", arabic: "لجنة 5", official: false },
 { code: "G", name: "Committee 6", arabic: "لجنة 6", official: false },
];
export const committeeName = (committee: Committee, language: Language) => language === "ar" ? committee.arabic : committee.name;
