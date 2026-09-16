import Image from "next/image";
import { Pointer } from "lucide-react";
import type { Seat } from "@/lib/types";
import type { Translations } from "@/lib/translations";

export function SeatMap({ seat, t, openTicket }: { seat: Seat; t: Translations; openTicket: () => void }) {
  const mainStand = seat.section === "A";
  return <div className={`seat-photograph${mainStand ? " seat-photograph-main-stand" : ""}`}>
    {/* The photo has no baked-in member data. Labels and the seat hit area remain real UI. */}
    <Image src={mainStand ? "/images/vip-main-stand-seat.png" : "/images/stadium-seats.webp"} width={1536} height={1024} sizes={mainStand ? "(max-width: 700px) 135vw, (max-width: 1100px) 65vw, 900px" : "(max-width: 700px) 90vw, (max-width: 1100px) 65vw, 900px"} alt={mainStand ? t.mainStandSeatAlt : t.seatAlt}/>
    <span className="seat-light" aria-hidden="true"/>
    <button className="seat-hit-area" onClick={openTicket} aria-label={`${t.openSeat} ${seat.number}`}><span className="seat-plaque" dir="ltr">{seat.number}</span><span className="tap-seat"><Pointer size={15}/>{t.yourSeat}</span></button>
    {!mainStand && <><span className="neighbor-number left" dir="ltr" aria-hidden="true">{seat.section}-023</span><span className="neighbor-number right" dir="ltr" aria-hidden="true">{seat.section}-025</span></>}
    <div className="seat-photo-caption"><span><i/>{t.assigned}</span><span dir="ltr">{seat.number}</span></div>
  </div>;
}
