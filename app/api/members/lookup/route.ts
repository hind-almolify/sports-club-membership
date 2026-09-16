import { createClient } from "@supabase/supabase-js";
import { normalizeAcademicId, validAcademicId, toMember } from "../../../../lib/members.ts";

export const runtime = "nodejs";
const headers = { "Cache-Control": "no-store" };
const failure = () => Response.json({ error: "تعذّر البحث الآن. حاول مرة أخرى لاحقًا." }, { status: 500, headers });

// Temporary server-side diagnostics. Log only selected fields, never the error object or stack.
function logLookupError(error: unknown) {
  const source = error && typeof error === "object" ? error : { message: "Unknown Supabase error" };
  const fields: Record<string, string> = {};
  for (const field of ["message", "code", "details"] as const) {
    if (!(field in source)) continue;
    const value = (source as Record<string, unknown>)[field];
    if (typeof value !== "string") continue;
    let safeValue = value;
    for (const secret of [process.env.SUPABASE_SECRET_KEY, process.env.SUPABASE_URL]) {
      if (secret) safeValue = safeValue.split(secret).join("[REDACTED]");
    }
    fields[field] = safeValue
      .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
      .replace(/sb_secret_[A-Za-z0-9_-]+/g, "[REDACTED]")
      .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[REDACTED]");
  }
  console.error(fields);
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch {
    return Response.json({ error: "طلب غير صالح." }, { status: 400, headers });
  }
  const academicId = body && typeof body === "object" && "academic_id" in body ? body.academic_id : undefined;
  if (!validAcademicId(academicId)) {
    return Response.json({ error: "أدخل رقمًا أكاديميًا صحيحًا مكوّنًا من 9 أرقام." }, { status: 400, headers });
  }
  try {
    // Route handlers execute only on the server. Never expose these credentials in a response.
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) {
      logLookupError(new Error("Supabase server configuration is incomplete."));
      return failure();
    }
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const { data, error } = await supabase.from("members")
      .select("name,academic_id,committee,committee_code,seat_number,role")
      .eq("academic_id", normalizeAcademicId(academicId))
      .abortSignal(AbortSignal.timeout(10000))
      .maybeSingle();
    if (error) {
      logLookupError(error);
      return failure();
    }
    if (!data) return Response.json({ error: "لم نعثر على عضوية بهذا الرقم." }, { status: 404, headers });
    const { name, academic_id, committee, committee_code, seat_number, role } = data;
    const member = toMember({ name, academic_id, committee, committee_code, seat_number, role });
    return Response.json({ name, academic_id, committee: member.committeeLabel, committee_code, seat_number, ...(member.role !== undefined ? { role: member.role } : {}) }, { headers });
  } catch (error) {
    logLookupError(error);
    return failure();
  }
}
