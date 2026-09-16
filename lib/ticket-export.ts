import { isSectionAPass, memberRole } from "./section-a-pass";
import { createSectionAPassImage } from "./section-a-export";
import { membershipQr } from "./membership-qr";
import type { Committee, Language, Member } from "./types";
import type { Translations } from "./translations";
import { committeeName } from "./committees";

export function ticketText(member: Member, committee: Committee, language: Language, t: Translations) {
  return [t.club, ...(isSectionAPass(member) ? ["VIP", t.mainStand, ...(memberRole(member.role) ? [t.role + ": " + member.role] : [])] : []), `${t.memberName}: ${language === "ar" ? member.name : member.englishName}`, `${t.academicId}: ${member.academicId}`, `${t.section}: ${committee.code}`, `${t.committee}: ${committeeName(committee,language)}`, `${t.seat}: ${member.seat}`, `${t.season}: ${member.season}`].join("\n");
}
// Native canvas export keeps Arabic shaping intact and produces a phone-friendly PNG.
export async function createTicketImage(member: Member, committee: Committee, language: Language, t: Translations): Promise<Blob> {
  if (isSectionAPass(member)) return createSectionAPassImage(member, committee, language, t);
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
  rule(738);text(`${t.committee} · ${committee.code}`,787,23,"#748172");
  // Wrap long names instead of horizontally compressing the exported lettering.
  const sectionName = committeeName(committee,language), size = language === "ar" ? 36 : 35;
  ctx.font = `600 ${size}px ${font}`;
  const lines: string[] = []; let line = "";
  for (const word of sectionName.split(" ")) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > 850) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  lines.forEach((value,index) => text(value, lines.length > 1 ? 832 + index*43 : 851, size,"#14271c",600));
  rule(904);text(t.seat,963,23,"#748172");text(member.seat,1043,66,"#14271c",600);
  const qr = membershipQr(window.location.origin, member.seat);
  const cell = Math.floor(216 / qr.size), dimension = cell * qr.size;
  const originX = (canvas.width - dimension) / 2, originY = 1080;
  ctx.fillStyle = "#f1f0e7";
  ctx.fillRect(originX, originY, dimension, dimension);
  ctx.fillStyle = "#162d1c";
  for (const [x,y] of qr.cells) ctx.fillRect(originX + x * cell, originY + y * cell, cell, cell);
  text(t.qrCaption,1330,20,"#697b67");text(t.university,1422,26,"#435d47");
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image export failed")),"image/png"));
}
export function downloadTicket(blob: Blob, seat: string) {
  const url=URL.createObjectURL(blob), link=document.createElement("a");link.href=url;link.download=`Sports-Club-${seat}-2026-2027.png`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

