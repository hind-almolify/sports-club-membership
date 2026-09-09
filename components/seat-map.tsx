import { Check, Pointer } from "lucide-react";
import type { Seat } from "@/lib/types";
import type { Translations } from "@/lib/translations";

export function SeatMap({ seat, t, confirm, confirmed = false }: { seat: Seat; t: Translations; confirm?: () => void; confirmed?: boolean }) {
  return <div className={`seat-photograph ${confirmed ? "confirmed" : ""}`}>
    {/* The photo has no baked-in member data. Labels and the seat hit area remain real UI. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/images/stadium-seats.webp" width="1536" height="1024" alt={t.seatAlt}/>
    <span className="seat-light" aria-hidden="true"/>
    {confirmed ? <div className="seat-hit-area"><span className="seat-plaque" dir="ltr">{seat.number}</span></div> : <button className="seat-hit-area" onClick={confirm} aria-label={`${t.openSeat} ${seat.number}`}><span className="seat-plaque" dir="ltr">{seat.number}</span><span className="tap-seat"><Pointer size={15}/>{t.yourSeat}</span></button>}
    <span className="neighbor-number left" dir="ltr" aria-hidden="true">{seat.section}-023</span><span className="neighbor-number right" dir="ltr" aria-hidden="true">{seat.section}-025</span>
    <div className="seat-photo-caption"><span><i/>{t.assigned}</span><span dir="ltr">{seat.number}</span>{confirmed && <Check size={18}/>}</div>
  </div>;
}
