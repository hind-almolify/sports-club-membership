"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, Check, Fingerprint, LoaderCircle, ShieldCheck, Ticket } from "lucide-react";
import { Header, ForwardArrow, ProgressIndicator, SportsStrip } from "@/components/club-ui";
import { StadiumMap } from "@/components/stadium-map";
import { SeatMap } from "@/components/seat-map";
import { MembershipTicket } from "@/components/membership-ticket";
import { committees, committeeName } from "@/lib/committees";
import { findMember, members, normalizeAcademicId } from "@/lib/members";
import { translations, type Translations } from "@/lib/translations";
import type { Language, Member, Seat, Step } from "@/lib/types";

export default function Home() {
  const [language,setLanguage]=useState<Language>("ar"),[step,setStep]=useState<Step>("home");
  const [id,setId]=useState(""),[error,setError]=useState<"invalidId"|"notFound"|null>(null),[loading,setLoading]=useState(false);
  const [member,setMember]=useState<Member|null>(null),[selected,setSelected]=useState("D");
  const heading=useRef<HTMLHeadingElement>(null),request=useRef(0),first=useRef(true);
  const t=translations[language], committee=committees.find(c=>c.code===(member?.committee??"D"))!, viewing=committees.find(c=>c.code===selected)!;
  const seat:Seat={number:member?.seat??"",section:member?.committee??"",assigned:true};
  const go=(next:Step)=>{request.current++;setLoading(false);setStep(next);};
  useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=language==="ar"?"rtl":"ltr";document.title=`${translations[language].club} | ${translations[language].searchTitle}`;},[language]);
  useEffect(()=>{if(first.current){first.current=false;return;}heading.current?.focus();window.scrollTo({top:0,behavior:"instant"});},[step]);
  useEffect(()=>()=>{request.current++;},[]);
  useEffect(()=>{
    type Tool={name:string;description:string;inputSchema:object;annotations:{readOnlyHint:boolean};execute:(input:unknown)=>unknown};
    const context=(document as Document&{modelContext?:{registerTool:(tool:Tool,options:{signal:AbortSignal})=>void|Promise<void>}}).modelContext;
    if(!context?.registerTool)return;const lifecycle=new AbortController();
    try{void Promise.resolve(context.registerTool({name:"open_membership_pass",description:"Find a mock Academic ID and open the member pass in the current language.",inputSchema:{type:"object",properties:{academicId:{type:"string"}},required:["academicId"],additionalProperties:false},annotations:{readOnlyHint:false},execute(input:unknown){
      if(!input||typeof input!=="object"||!("academicId" in input)||typeof input.academicId!=="string")return{error:"Academic ID required"};
      const result=findMember(input.academicId);if(!result)return{error:"Member not found"};
      request.current++;flushSync(()=>{setMember(result);setSelected(result.committee);setId(result.academicId);setError(null);setLoading(false);setStep("ticket");});
      return{status:"pass_opened",seat:result.seat};
    }},{signal:lifecycle.signal})).catch(()=>{});}catch{/* Manual flow remains available. */}return()=>lifecycle.abort();
  },[]);
  async function lookup(event:FormEvent){
    event.preventDefault();if(loading)return;
    const value=normalizeAcademicId(id);if(!/^\d{9}$/.test(value)){setError("invalidId");return;}
    setError(null);setLoading(true);const token=++request.current;
    // A brief local lookup phase makes the progress legible without introducing a backend.
    await new Promise(resolve=>setTimeout(resolve,450));if(token!==request.current)return;
    const result=findMember(value);setLoading(false);
    if(!result){setError("notFound");return;}
    setMember(result);setSelected(result.committee);setStep("section");
  }
  const back=()=>go(step==="lookup"?"home":step==="section"?"lookup":step==="seat"?"section":step==="confirmation"?"seat":"confirmation");
  const title=(eyebrow:keyof Translations,headline:keyof Translations,copy:keyof Translations)=> <div className="page-title"><p className="eyebrow"><span/>{t[eyebrow]}</p><h1 ref={heading} tabIndex={-1}>{t[headline]}</h1><p className="page-copy">{t[copy]}</p></div>;
  return <div className={`experience step-${step}`} dir={language==="ar"?"rtl":"ltr"} lang={language}>
    <div className="venue-background" aria-hidden="true"/><div className="venue-shade" aria-hidden="true"/>
    <Header language={language} setLanguage={setLanguage} home={()=>go("home")} t={t}/>
    <main className="main-content">
      {step==="home"?<section className="landing stage">
        <div className="landing-copy"><p className="eyebrow"><span/>{t.heroEyebrow}</p><h1 ref={heading} tabIndex={-1}><span>{t.heroLine1}</span><em>{t.heroLine2}</em></h1><p className="hero-copy">{t.heroCopy}</p><button className="primary landing-cta" onClick={()=>go("lookup")}>{t.heroCta}<ForwardArrow/></button><span className="hero-note">{t.heroNote}</span></div>
        <div className="venue-stamp" aria-hidden="true"><span>26</span><i/><span>27</span></div>
        <SportsStrip t={t}/>
      </section>:<>
      <div className="journey-bar"><button className="back-button" onClick={back}><ArrowLeft className="direction-arrow" size={17}/>{t.back}</button><ProgressIndicator step={step} t={t}/><span className="journey-season">{t.season} <bdi>2026 / 2027</bdi></span></div>
      {step==="lookup"&&<section className="search-stage stage">{title("searchEyebrow","searchTitle","searchCopy")}<form onSubmit={lookup} noValidate aria-busy={loading}><label htmlFor="academic-id">{t.academicId}</label><div className={`id-input ${error?"invalid":""}`}><Fingerprint size={23}/><input id="academic-id" name="academic-id" inputMode="numeric" autoComplete="off" maxLength={16} value={id} onChange={e=>{setId(e.target.value);setError(null);}} placeholder={t.idPlaceholder} aria-invalid={!!error} aria-describedby={error?"id-error":"demo-hint"} disabled={loading}/></div>{error&&<p id="id-error" className="form-error" role="alert">{t[error]}</p>}<button className="primary" type="submit" disabled={loading}>{loading?t.searching:t.search}{loading?<LoaderCircle className="spinner" size={20}/>:<ForwardArrow/>}</button><p className="demo-hint" id="demo-hint">{t.demo}<button type="button" disabled={loading} onClick={()=>{setId(members[0].academicId);setError(null);}}>{t.useDemo} <bdi>{members[0].academicId}</bdi></button></p></form><div className="search-foot"><ShieldCheck size={18}/>{t.searchFoot}</div></section>}
      {step==="section"&&member&&<section className="section-stage stage">{title("sectionEyebrow","sectionTitle","sectionCopy")}<div className="arena-layout"><aside className="committee-navigation"><h2>{t.committees}</h2><div className="committee-list">{committees.map(c=><button key={c.code} className={`${selected===c.code?"selected":""} ${member.committee===c.code?"own":""}`} onClick={()=>setSelected(c.code)} aria-pressed={selected===c.code}><span className="committee-code">{c.code}</span><span>{committeeName(c,language)}</span>{c.code===member.committee&&<span className="your-section-tag">{t.yourSection}</span>}</button>)}</div></aside><StadiumMap language={language} assigned={member.committee} selected={selected} select={setSelected} t={t}/><aside className="section-detail"><p className="eyebrow">{selected===member.committee?t.assignedSection:t.section}</p><div className="section-letter" dir="ltr">{selected}</div><h2>{committeeName(viewing,language)}</h2>{!viewing.official&&<small className="temporary-label">{t.placeholderCommittee}</small>}{selected===member.committee?<><p className="welcome-name">{t.welcome} {language==="ar"?member.name:member.englishName}</p><div className="assigned-seat-summary"><span>{t.yourSeat}</span><strong dir="ltr">{member.seat}</strong></div><button className="primary" onClick={()=>go("seat")}>{t.enterSection}<ForwardArrow/></button></>:<><p className="section-help">{t.otherSectionInfo}</p><button className="secondary" onClick={()=>setSelected(member.committee)}>{t.returnSection}<ForwardArrow/></button></>}</aside></div><p className="arena-footnote">{t.sectionHint}</p></section>}
      {step==="seat"&&member&&<section className="seat-stage stage">{title("seatEyebrow","seatTitle","seatCopy")}<div className="seat-scene-layout"><SeatMap seat={seat} t={t} confirm={()=>go("confirmation")}/><aside className="seat-story"><span className="eyebrow">{t.section} <bdi>{member.committee}</bdi></span><h2>{committeeName(committee,language)}</h2><span className="story-rule"/><p>{t.seat}</p><strong className="story-seat" dir="ltr">{member.seat}</strong><span className="seat-owner">{language==="ar"?member.name:member.englishName}</span><span className="assigned-note"><Check size={16}/>{t.assigned}</span></aside></div></section>}
      {step==="confirmation"&&member&&<section className="confirmation-stage stage"><div className="confirmation-top"><span className="success-symbol"><Check size={25}/></span>{title("readyEyebrow","ready","readyCopy")}</div><div className="confirmation-photo"><SeatMap seat={seat} t={t} confirmed/></div><div className="confirmation-bottom"><div><span>{committeeName(committee,language)}</span><strong dir="ltr">{member.seat}</strong></div><button className="primary" onClick={()=>go("ticket")}>{t.viewTicket}<Ticket size={20}/></button></div></section>}
      {step==="ticket"&&member&&<section className="ticket-stage stage">{title("ticketEyebrow","ticketTitle","ticketCopy")}<MembershipTicket member={member} committee={committee} language={language} t={t}/><button className="ticket-back back-button" onClick={()=>go("seat")}><ArrowLeft className="direction-arrow" size={16}/>{t.ticketBack}</button></section>}
      </>}
    </main>
    <footer className="site-footer"><span>{t.club}</span><span>{t.footer}</span><span dir="ltr">2026 / 2027</span></footer>
  </div>;
}

