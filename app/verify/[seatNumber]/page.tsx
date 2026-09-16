import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { CircleCheck, CircleAlert } from "lucide-react";
import { ClubMark } from "@/components/club-ui";
import { verifyMember } from "@/lib/verify-member";
import styles from "./verification.module.css";

export const metadata: Metadata = {
  title: "التحقق من العضوية | نادي الرياضة الجامعية",
  robots: { index: false, follow: false },
};

export default async function VerificationPage({ params }: { params: Promise<{ seatNumber: string }> }) {
  await connection();
  const { seatNumber } = await params;
  const result = await verifyMember(seatNumber);
  const member = result.status === "found" ? result.member : null;

  return <main className={styles.page} lang="ar" dir="rtl">
    <Image className={styles.background} src="/images/stadium-seats.webp" alt="" fill sizes="100vw"/>
    <div className={styles.shade}/>
    <header className={styles.header}>
      <Link href="/" className={styles.logos} aria-label="نادي الرياضة الجامعية – الرئيسية">
        <span className={styles.clubLogo}><ClubMark/></span>
        <span className={styles.divider}/>
        <span className="university-brand"><Image className="university-logo" src="/logos/majmaah-uni-svg.svg" width={1000} height={1000} alt="جامعة المجمعة"/></span>
      </Link>
      <h1>التحقق من العضوية</h1>
      <p lang="en" dir="ltr">Membership Verification</p>
    </header>
    <section className={styles.card} aria-labelledby="verification-status">
      <div className={styles.statusIcon}>{member ? <CircleCheck size={48} strokeWidth={1.6} aria-hidden="true"/> : <CircleAlert size={48} strokeWidth={1.6} aria-hidden="true"/>}</div>
      <h2 id="verification-status">{member ? "عضوية فعّالة" : "تعذر التحقق من العضوية"}</h2>
      <p className={styles.subtitle}>{member ? "هذه العضوية سارية في نادي الرياضة الجامعية" : result.status === "not-found" ? "لم يتم العثور على عضوية مسجلة بهذا الرقم." : "تعذر التحقق الآن. يرجى المحاولة مرة أخرى لاحقًا."}</p>
      {member && <dl className={styles.details}>
        <div><dt>اسم العضو</dt><dd>{member.name}</dd></div>
        {member.role && <div><dt>المنصب</dt><dd dir="auto">{member.role}</dd></div>}
        {member.committee_code === "A" && <div><dt>القسم</dt><dd>A</dd></div>}
        <div><dt>اللجنة / القسم</dt><dd>{member.committee}</dd></div>
        <div><dt>رقم العضوية / المقعد</dt><dd><bdi>{member.seat_number}</bdi></dd></div>
        <div><dt>الموسم</dt><dd><bdi>2026/2027</bdi></dd></div>
        <div><dt>الحالة</dt><dd className={styles.valid}>سارية</dd></div>
      </dl>}
      {member && <footer className={styles.issuer}>هذه العضوية صادرة من نادي الرياضة الجامعية – جامعة المجمعة</footer>}
      {!member && <Link className={styles.home} href="/">العودة إلى الرئيسية</Link>}
    </section>
  </main>;
}
