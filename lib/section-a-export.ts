import { membershipQr } from "./membership-qr";
import { memberRole } from "./section-a-pass";
import type { Committee, Language, Member } from "./types";
import type { Translations } from "./translations";

export async function createSectionAPassImage(member: Member, committee: Committee, language: Language, t: Translations): Promise<Blob> {
 await document.fonts.ready;
 const canvas = document.createElement("canvas"); canvas.width = 1080;
 const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Canvas unavailable");
 const font = getComputedStyle(document.documentElement).getPropertyValue("--font-alexandria").trim() || "sans-serif";
 const wrap = (value: string, size: number) => {
  ctx.font = `500 ${size}px ${font}`;
  const lines: string[] = []; let line = "";
  // Split oversized tokens too, without truncating the stored role.
  for (const word of value.split(/\s+/)) {
   if (ctx.measureText(line ? line + " " + word : word).width <= 820) { line = line ? line + " " + word : word; continue; }
   if (line) lines.push(line); line = "";
   for (const character of Array.from(word)) {
    if (ctx.measureText(line + character).width > 820) { lines.push(line); line = ""; }
    line += character;
   }
  }
  if (line) lines.push(line); return lines;
 };
 const names = wrap(language === "ar" ? member.name : member.englishName, 50);
 const role = memberRole(member.role), roles = role ? wrap(role, 32) : [];
 const identityHeight = 310 + names.length*72 + roles.length*50;
 canvas.height = 970 + identityHeight;
 const text = (value: string, y: number, size: number, color = "#edf2e4", weight = 500) => {
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = "center";
  ctx.direction = /[\u0600-\u06ff]/.test(value) ? "rtl" : "ltr"; ctx.fillText(value,540,y,850);
 };
 ctx.fillStyle="#0b2118";ctx.fillRect(0,0,1080,canvas.height);
 ctx.fillStyle="#102b20";ctx.beginPath();ctx.roundRect(48,48,984,canvas.height-96,24);ctx.fill();
 ctx.strokeStyle="#819578";ctx.lineWidth=2;ctx.stroke();
 const logo=new Image();logo.src="/logos/sport-club-white.png";
 try {await logo.decode();const scale=90/331;ctx.drawImage(logo,90-104*scale,86-137*scale,577*scale,597*scale);} catch { /* Export remains available without the logo. */ }
 text(t.club,128,30);text(t.season+" "+member.season,183,23,"#c3d4b5");
 ctx.fillStyle="#1c3e2e";ctx.fillRect(49,222,982,192);
 text("VIP · A",306,62,"#edf2e4",600);text(t.mainStand+" / "+t.stadiumAccess,370,25,"#c3d4b5");
 ctx.fillStyle="#f1f0e7";ctx.fillRect(49,414,982,identityHeight);
 text(t.memberName,470,23,"#61735f");let y=535;
 names.forEach(line=>{text(line,y,50,"#14271c",600);y+=72;});
 roles.forEach(line=>{text(line,y,32,"#42644c");y+=50;});
 y+=24;ctx.strokeStyle="#b9c1b3";ctx.beginPath();ctx.moveTo(130,y);ctx.lineTo(950,y);ctx.stroke();
 text(committee.arabic,y+66,31,"#14271c",600);text(committee.name,y+112,24,"#61735f");
 const bottom=414+identityHeight;
 text(t.section+" A",bottom+57,26,"#c3d4b5");text(t.seat+" · "+member.seat,bottom+118,34);
 const qr=membershipQr(window.location.origin,member.seat),cell=Math.floor(216/qr.size),dim=cell*qr.size;
 const x=(1080-dim)/2,top=bottom+150;
 ctx.fillStyle="#f1f0e7";ctx.fillRect(x,top,dim,dim);ctx.fillStyle="#162d1c";
 for(const [qx,qy] of qr.cells)ctx.fillRect(x+qx*cell,top+qy*cell,cell,cell);
 text(t.qrCaption,bottom+397,20,"#c3d4b5");text(t.university,bottom+456,23,"#c3d4b5");text(t.vipPass,bottom+493,18,"#c3d4b5");
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image export failed")),"image/png"));
}
