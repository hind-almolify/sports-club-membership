import type { Committee, Language, Member } from "./types";
import type { Translations } from "./translations";
import { committeeName } from "./committees";

export function ticketText(member: Member, committee: Committee, language: Language, t: Translations) {
  return [t.club, `${t.memberName}: ${language === "ar" ? member.name : member.englishName}`, `${t.academicId}: ${member.academicId}`, `${t.committee}: ${committeeName(committee,language)}`, `${t.seat}: ${member.seat}`, `${t.season}: ${member.season}`].join("\n");
}
// Native canvas export keeps Arabic shaping intact and produces a phone-friendly PNG.
export async function createTicketImage(member: Member, committee: Committee, language: Language, t: Translations): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1560;
  const ctx = canvas.getContext("2d"); if(!ctx) throw new Error("Canvas unavailable");
  const font = language === "ar" ? getComputedStyle(document.documentElement).getPropertyValue("--font-alexandria").trim() || 'sans-serif' : 'Arial, sans-serif';
  ctx.fillStyle = "#0b2118"; ctx.fillRect(0,0,1080,1560);
  ctx.fillStyle = "#f1f0e7"; ctx.beginPath();ctx.roundRect(48,48,984,1464,24);ctx.fill();
  ctx.fillStyle = "#183f2e";ctx.beginPath();ctx.roundRect(48,48,984,292,[24,24,0,0]);ctx.fill();
  // Render the complete original PNG at its intrinsic ratio, including transparent margins.
  const logo = new Image();
  logo.src = "/logos/sport-club-white.png";
  try {
    await logo.decode();
    const scale = 100 / 331;
    ctx.drawImage(logo,82 - 104 * scale,82 - 137 * scale,577 * scale,597 * scale);
  } catch { /* Keep the membership export available if the logo cannot load. */ }
  const text = (value: string, y: number, size: number, color = "#163226", weight = 500) => {
    ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${font}`;ctx.textAlign="center";ctx.direction=language === "ar" ? "rtl" : "ltr";ctx.fillText(value,540,y,870);
  };
  text(t.club,123,30,"#d4dfc4");text(t.memberPass,210,58,"#f7f6ed",700);text(`${t.season} ${member.season}`,279,27,"#c3d4b5");
  text(t.officialMember,395,23,"#4f745a");text(t.memberName,460,23,"#748172");text(language === "ar" ? member.name : member.englishName,538,55,"#14271c",700);
  const rule = (y:number) => {ctx.strokeStyle="#b9c1b3";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(132,y);ctx.lineTo(948,y);ctx.stroke();}
  rule(581);text(t.academicId,629,23,"#748172");text(member.academicId,694,46,"#14271c",600);
  rule(738);text(t.committee,787,23,"#748172");text(committeeName(committee,language),851,language === "ar" ? 36 : 35,"#14271c",600);
  rule(904);text(t.seat,963,23,"#748172");text(member.seat,1043,66,"#14271c",600);
  const originX=442, originY=1090, cell=7;
  ctx.fillStyle="#203e2b";
  for(const [x,y] of [[0,0],[20,0],[0,20]]) {ctx.fillRect(originX+x*cell,originY+y*cell,7*cell,7*cell);ctx.clearRect(originX+(x+1)*cell,originY+(y+1)*cell,5*cell,5*cell);ctx.fillStyle="#f1f0e7";ctx.fillRect(originX+(x+1)*cell,originY+(y+1)*cell,5*cell,5*cell);ctx.fillStyle="#203e2b";ctx.fillRect(originX+(x+2)*cell,originY+(y+2)*cell,3*cell,3*cell);}
  for(let y=0;y<27;y++)for(let x=0;x<27;x++){if((x<8&&y<8)||(x>18&&y<8)||(x<8&&y>18))continue;if((x*7+y*11+x*y)%5<2)ctx.fillRect(originX+x*cell,originY+y*cell,cell,cell);}
  text(t.qrPlaceholder,1330,20,"#697b67");text(t.university,1422,26,"#435d47");
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image export failed")),"image/png"));
}
export function downloadTicket(blob: Blob, seat: string) {
  const url=URL.createObjectURL(blob), link=document.createElement("a");link.href=url;link.download=`Sports-Club-${seat}-2026-2027.png`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

