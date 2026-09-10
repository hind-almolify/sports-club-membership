import { ArrowRight, Building2, Check, Circle, Gamepad2, Footprints, PersonStanding, Volleyball, Waves } from "lucide-react";
import type { Language, Step } from "@/lib/types";
import type { Translations } from "@/lib/translations";

export function ClubMark() {
  return <svg className="club-mark" viewBox="0 0 44 58" fill="none" aria-hidden="true"><path d="M26 3 11 19l9 8L7 42l14 13 16-19-9-8 10-14L26 3Z" stroke="currentColor" strokeWidth="2.5"/><path d="m26 3-4 20 6 5-7 27M11 19l11 4M7 42l17-6 13 0M20 27l4 9" stroke="currentColor" strokeWidth="2"/></svg>;
}
export function ForwardArrow() { return <ArrowRight className="direction-arrow" size={20} aria-hidden="true"/>; }
export function Header({ language, setLanguage, home, t }: { language: Language; setLanguage: (language: Language) => void; home: () => void; t: Translations }) {
  return <header className="site-header"><button className="brand-lockup" onClick={home} aria-label={t.home}>
    <span className="university-brand"><Building2 aria-hidden="true"/><span>{t.university}</span></span><span className="brand-divider"/>
    <span className="club-brand"><ClubMark/><span><strong>{t.club}</strong><small>{t.clubSub}</small></span></span>
  </button><div className="header-actions"><span className="season"><i/>{t.season} <bdi>2026 / 2027</bdi></span><div className="language-switcher" role="group" aria-label={t.language}><button lang="ar" aria-pressed={language === "ar"} onClick={() => setLanguage("ar")}>العربية</button><span>/</span><button lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button></div></div></header>;
}
export function ProgressIndicator({ step, t }: { step: Step; t: Translations }) {
  const current = step === "lookup" ? 0 : step === "section" ? 1 : step === "ticket" ? 3 : 2;
  return <ol className="journey-progress" aria-label={t.journey}>{[t.findMember,t.sectionStep,t.seatStep,t.ticketStep].map((label,i) => <li key={i} className={i === current ? "current" : i < current ? "complete" : ""} aria-current={i === current ? "step" : undefined}><span className="step-number">{i < current ? <Check size={13}/> : String(i+1).padStart(2,"0")}</span><span>{label}</span></li>)}</ol>;
}
export function SportsStrip({ t }: { t: Translations }) {
  return <div className="sports-strip"><span className="sports-caption">{t.community}</span><div className="sports-list">{[[Volleyball,t.basketball],[Volleyball,t.volleyball],[Footprints,t.athletics],[Waves,t.swimming],[PersonStanding,t.badminton],[Gamepad2,t.esports],[Circle,t.football]].map(([Icon,label],i) => { const SportIcon = Icon as typeof Volleyball; return <span key={i}><SportIcon size={21} strokeWidth={1.3}/><span>{label as string}</span></span>; })}</div></div>;
}
