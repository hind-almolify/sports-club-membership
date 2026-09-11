"use client";

import { useEffect, useState } from "react";
import { membershipQr } from "@/lib/membership-qr";

export function MembershipQR({ seatNumber, label }: { seatNumber: string; label: string }) {
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => { setOrigin(window.location.origin); }, []);
  if (!origin) return <span className="membership-qr" aria-busy="true"/>;
  const qr = membershipQr(origin, seatNumber);
  return <a className="membership-qr" href={qr.url} aria-label={label}>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect width={qr.size} height={qr.size} fill="#f1f0e7"/>
      <path fill="#162d1c" d={qr.cells.map(([x,y]) => `M${x} ${y}h1v1h-1z`).join("")}/>
    </svg>
  </a>;
}
