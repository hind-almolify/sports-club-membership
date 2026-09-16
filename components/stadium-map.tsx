import { committeeName } from "@/lib/committees";
import type { Committee, Language } from "@/lib/types";
import type { Translations } from "@/lib/translations";

const point = (radius: number, angle: number) => [+(360+radius*Math.cos(angle)).toFixed(3), +(300+radius*.78*Math.sin(angle)).toFixed(3)];
function sector(angle: number, outer: number, inner: number, count: number) {
  const start = angle - Math.PI/count + .023, end = angle + Math.PI/count - .023;
  return `M${point(outer,start)} A${outer} ${outer*.78} 0 0 1 ${point(outer,end)} L${point(inner,end)} A${inner} ${inner*.78} 0 0 0 ${point(inner,start)} Z`;
}
export function StadiumMap({ committees, language, assigned, selected, select, t }: { committees: Committee[]; language: Language; assigned: string; selected: string; select: (code: string) => void; t: Translations }) {
  const count = committees.length;
  return <div className="stadium-visual"><div className="map-compass" aria-hidden="true"><span>↑</span>{t.north}</div><svg className="stadium-svg" viewBox="0 0 720 600" role="group" aria-label={t.arenaLabel}>
    <defs><linearGradient id="concrete" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#84918a"/><stop offset=".5" stopColor="#414d46"/><stop offset="1" stopColor="#273a30"/></linearGradient><linearGradient id="lit-section" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ceddb6"/><stop offset=".4" stopColor="#7f9d70"/><stop offset="1" stopColor="#2f603f"/></linearGradient><radialGradient id="arena-floor"><stop stopColor="#2e4b36"/><stop offset="1" stopColor="#0c2016"/></radialGradient><filter id="section-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="stadium-shadow"><feDropShadow dx="0" dy="20" stdDeviation="15" floodColor="#000" floodOpacity=".8"/></filter></defs>
    <g filter="url(#stadium-shadow)"><ellipse cx="360" cy="307" rx="311" ry="246" fill="#09110d" stroke="#6f7e7050" strokeWidth="3"/>
    {committees.map((committee) => {
      const mainStand = committee.stand === "main";
      const own = assigned === committee.code, active = selected === committee.code, angle = committee.angle*Math.PI/180, label = point(274,angle);
      return <g key={committee.code} role="button" tabIndex={0} className={`stadium-section ${own ? "assigned-section" : ""}`} aria-label={`${t.section} ${committee.code}: ${committeeName(committee,language)}${own ? ` — ${t.yourSection}` : ""}`} aria-pressed={active} onClick={() => select(committee.code)} onKeyDown={event => { if(event.key === "Enter" || event.key === " ") {event.preventDefault();select(committee.code);} }}>
        <title>{committeeName(committee,language)}</title>
        {own && <path d={sector(angle,294,159,count)} fill="#bcf2aa" opacity=".4" filter="url(#section-glow)"/>}
        <path className="section-body" d={sector(angle,294,159,count)} fill={own ? "url(#lit-section)" : "url(#concrete)"} stroke={own ? "#daeec4" : active ? "#edf0e9" : "#8b94876b"} strokeWidth={own || active ? 2.5 : 1}/>
        {!mainStand && [178,200,222,244,267].map(r=><path key={r} d={sector(angle,r+2,r,count)} fill={own ? "#ecf6d590" : "#b7beb04a"}/>)}
        {!mainStand && Array.from({length:6},(_,row)=>Array.from({length:13},(_,col)=>{ const a=angle-Math.PI/count+(.07+col*.07)*Math.PI*2/count; const p=point(170+row*19,a); return <rect key={`${row}-${col}`} x={p[0]-2.8} y={p[1]-2} width="5.6" height="4" rx="1" fill={own ? "#e2e9cd" : "#c1c6b9"} opacity={own ? .88 : .55} transform={`rotate(${+(a*180/Math.PI+90).toFixed(3)} ${p[0]} ${p[1]})`}/>;}))}
        {mainStand && <g className="main-stand-architecture" aria-hidden="true">
          <path d="M266 145V105Q360 70 454 105V145M276 143H444" fill="none" stroke="#b7beb0" strokeOpacity=".65" strokeWidth="2"/>
          <path d="M284 114H436V166H284Z" fill="#273a30" fillOpacity=".2" stroke="#b7beb0" strokeOpacity=".35"/>
          {[0,1,2,3,4].map(row => <g key={row}>
            <path d={`M290 ${117+row*10}H430`} stroke="#b7beb0" strokeOpacity=".3"/>
            {Array.from({length:12},(_,col) => <rect key={col} x={292+col*12+(col>=6?4:0)} y={119+row*10} width="5.6" height="4" rx="1" fill={own ? "#e2e9cd" : "#c1c6b9"} opacity={own ? .88 : .55}/>) }
          </g>)}
        </g>}
        <rect x={label[0]-15} y={label[1]-17} width="30" height="34" rx="3" fill={own ? "#e5eed4" : "#bac0b4"}/><text x={label[0]} y={label[1]+8} fontSize="25" textAnchor="middle" fontFamily="Arial" fontWeight="700" fill="#172519">{committee.code}</text>
      </g>;
    })}
    <ellipse cx="360" cy="300" rx="152" ry="119" fill="url(#arena-floor)" stroke="#82977a" strokeWidth="2"/>
    {[0,1,2,3].map(i=><rect key={i} x={242+i*7} y={211+i*6} width={236-i*14} height={178-i*12} rx={78-i*5} fill="none" stroke="#a7b498" strokeOpacity=".32" strokeWidth="1"/>)}
    <path d="M312 258h96v84h-96zM360 258v84" fill="none" stroke="#bdc9ad" strokeOpacity=".35"/><circle cx="360" cy="300" r="17" stroke="#bdc9ad" strokeOpacity=".35" fill="none"/>
    <text x="360" y="414" textAnchor="middle" fontSize={language === "ar" ? "15" : "10"} fill="#ccdac0" fontFamily="inherit">{t.allSports}</text></g>
  </svg><div className="map-key"><span><i/>{t.yourSection}</span><span><i/>{t.otherSections}</span></div></div>;
}
