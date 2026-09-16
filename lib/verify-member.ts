import "server-only";
import { memberRole } from "./section-a-pass.ts";
import { resolveCommittee } from "./committees.ts";
import { createClient } from "@supabase/supabase-js";

type VerifiedMember = { name: string; committee: string; seat_number: string; role?: string | null; committee_code?: string };
export type VerificationResult =
  | { status: "found"; member: VerifiedMember }
  | { status: "not-found" | "unavailable" };

export async function verifyMember(seatNumber: string): Promise<VerificationResult> {
  // A seat code is required. Bare academic IDs, paths and query fragments are not accepted.
  if (!/^[A-Za-z]{1,12}-[0-9]{1,8}$/.test(seatNumber)) return { status: "not-found" };
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) return { status: "unavailable" };
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data, error } = await supabase.from("members")
      .select("name,committee,committee_code,seat_number,role")
      .eq("seat_number", seatNumber)
      .abortSignal(AbortSignal.timeout(10000))
      .maybeSingle();
    if (error) return { status: "unavailable" };
    if (!data) return { status: "not-found" };
    if (typeof data.name !== "string" || !data.name.trim() ||
        typeof data.committee !== "string" || !data.committee.trim() ||
        data.seat_number !== seatNumber) return { status: "unavailable" };
    const committee = resolveCommittee(typeof data.committee_code === "string" ? data.committee_code : "", data.committee);
    if (!committee) return { status: "unavailable" };
    return { status: "found", member: { name: data.name, committee: committee.arabic, seat_number: data.seat_number, ...(data.committee_code === "A" && committee.code === "A" ? { committee_code: committee.code, role: memberRole(data.role) } : {}) } };
  } catch {
    return { status: "unavailable" };
  }
}
