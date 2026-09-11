import QRCode from "qrcode";

export function verificationUrl(origin: string, seatNumber: string) {
  const site = new URL(origin);
  if (site.protocol !== "https:" && site.protocol !== "http:") throw new Error("Invalid site origin");
  return `${site.origin}/verify/${encodeURIComponent(seatNumber)}`;
}

// Shared by the on-screen SVG and the downloaded PNG, including a four-module quiet zone.
export function membershipQr(origin: string, seatNumber: string) {
  const url = verificationUrl(origin, seatNumber);
  const { modules } = QRCode.create(url, { errorCorrectionLevel: "M" });
  const margin = 4;
  const size = modules.size + margin * 2;
  const cells: [number, number][] = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.get(y, x)) cells.push([x + margin, y + margin]);
    }
  }
  return { url, size, cells };
}
