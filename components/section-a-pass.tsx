import { ClubMark } from "./club-ui";
import { MembershipQR } from "./membership-qr";
import { memberRole } from "@/lib/section-a-pass";
import type { Committee, Language, Member } from "@/lib/types";
import type { Translations } from "@/lib/translations";

export function SectionAPass({ member, committee, language, t }: { member: Member; committee: Committee; language: Language; t: Translations }) {
 const role = memberRole(member.role);
 return <article className="section-a-pass" aria-label={t.vipPass}>
  <header className="pass-header"><ClubMark/><div><strong>{t.club}</strong><span>{t.season} <bdi>{member.season}</bdi></span></div></header>
  <div className="pass-access"><strong lang="en" dir="ltr">VIP</strong><div><span>{t.mainStand}</span><small>{t.stadiumAccess}</small></div><span className="pass-zone"><bdi>A</bdi></span></div>
  <div className="pass-identity"><span className="ticket-label">{t.memberName}</span><h3 dir="auto">{language === "ar" ? member.name : member.englishName}</h3>{role && <p className="pass-role" dir="auto">{role}</p>}
   <div className="pass-section"><strong lang="ar" dir="rtl">{committee.arabic}</strong><span lang="en" dir="ltr">{committee.name}</span></div>
  </div>
  <div className="pass-verification"><div><span className="ticket-label">{t.section} <bdi>A</bdi></span><span className="ticket-label">{t.seat}</span><strong className="pass-seat" dir="ltr">{member.seat}</strong><span className="pass-status">{t.officialMember}</span></div><div className="pass-qr"><MembershipQR seatNumber={member.seat} label={t.qrAccessible}/><span>{t.qrCaption}</span></div></div>
  <footer>{t.university}<span>{t.vipPass}</span></footer>
 </article>;
}
