export type Language = "ar" | "en";
export type Step = "home" | "lookup" | "section" | "seat" | "ticket";
export interface Committee { code: string; name: string; arabic: string; angle: number; stand?: "main"; }
export interface Member { name: string; englishName: string; academicId: string; committee: string; committeeLabel: string; seat: string; season: string; }
export interface Seat { number: string; section: string; assigned: boolean; }
