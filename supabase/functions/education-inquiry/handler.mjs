const programs = ["kids", "gaat", "career", "university", "teachers", "senior", "undecided"];
const audiences = ["유아·초등", "중·고등", "대학생", "교원·기관", "성인·시니어", "기타"];
const attributionOptions = {
  source: ["naver_blog", "instagram", "direct", "other", "unknown"],
  medium: ["banner", "profile", "link"],
  campaign: ["school_ai", "career", "senior", "education_inquiry"],
  content: ["sangji_middle_school", "program", "contact"],
};
const lengths = { name: 60, phone: 24, organization: 120, email: 254, region: 80, schedule: 120, budget: 80, message: 2000 };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();

export function validate(raw, version) {
  if (!raw || !uuid.test(raw.request_id) || raw.website || raw.consent !== true || raw.consent_version !== version) return;
  if (!["organization", "individual", "other"].includes(raw.kind) || !audiences.includes(raw.audience)) return;
  if (!Array.isArray(raw.programs) || !raw.programs.length || raw.programs.length > programs.length ||
      raw.programs.some((program) => !programs.includes(program))) return;
  const interests = [...new Set(raw.programs)].sort();
  if (interests.includes("undecided") && interests.length !== 1) return;
  const inquiry = { kind: raw.kind, audience: raw.audience, programs: interests };
  for (const [field, limit] of Object.entries(lengths)) {
    const value = raw[field] ?? "";
    if (typeof value !== "string" || value.length > limit || value.includes("\0")) return;
    if (value.trim()) inquiry[field] = value.trim();
  }
  if (!inquiry.name || (raw.kind === "organization" && !inquiry.organization)) return;
  if (!/^\+?[0-9][0-9 ()-]*$/.test(inquiry.phone ?? "")) return;
  const digits = inquiry.phone.replace(/\D/g, "");
  inquiry.phone = digits.startsWith("82") ? "0" + digits.slice(2) : digits;
  if (!/^0[0-9]{8,10}$/.test(inquiry.phone)) return;
  if (inquiry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) return;
  if (raw.count !== undefined && raw.count !== "") {
    if (typeof raw.count !== "string" || !/^\d{1,6}$/.test(raw.count) || +raw.count < 1 || +raw.count > 100000) return;
    inquiry.count = +raw.count;
  }
  inquiry.attribution = { source: "unknown" };
  for (const [field, options] of Object.entries(attributionOptions)) {
    if (options.includes(raw.attribution?.[field])) inquiry.attribution[field] = raw.attribution[field];
  }
  return inquiry;
}

async function boundedJson(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let body = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 24000) {
      await reader.cancel();
      throw new Error("Body too large");
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createHandler(env, fetcher = fetch) {
  const database = (resource, options = {}) => {
    const key = env("SUPABASE_SERVICE_ROLE_KEY");
    if (!key || !env("SUPABASE_URL")) throw new Error("Database unavailable");
    return fetcher(env("SUPABASE_URL") + "/rest/v1/" + resource, {
      ...options,
      headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(7000),
    });
  };
  const rpc = (name, body) => database("rpc/" + name, { method: "POST", body: JSON.stringify(body) });

  async function notify(request, reply) {
    const secret = env("INQUIRY_NOTIFY_SECRET");
    if (!secret || request.headers.get("Authorization") !== "Bearer " + secret) return reply(401);
    const mailKey = env("RESEND_API_KEY");
    const from = env("INQUIRY_NOTIFY_FROM");
    const to = env("INQUIRY_NOTIFY_TO");
    const operatorUrl = env("INQUIRY_OPERATOR_URL");
    if (!mailKey || !from || !to ||
        !/^https:\/\/supabase\.com\/dashboard\/project\/[a-z0-9]+\/editor(?:\/[^\s]*)?$/.test(operatorUrl ?? "")) return reply(503);
    const claim = await rpc("claim_education_notifications", {});
    if (!claim.ok) return reply(503);
    const rows = await claim.json();
    const results = await Promise.all(rows.map(async (row) => {
      let failure = "delivery_unconfirmed";
      try {
        const mail = await fetcher("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: "Bearer " + mailKey, "Content-Type": "application/json", "Idempotency-Key": "education-inquiry/" + row.id },
          body: JSON.stringify({ from, to: [to], subject: "새 교육 문의가 접수되었습니다", text: "접수 번호 " + row.id + "\n접수 내역 확인 " + operatorUrl + "\neducation_inquiries에서 접수 번호로 검색해 주세요." }),
          signal: AbortSignal.timeout(8000),
        });
        failure = mail.ok ? null : "provider_rejected";
      } catch {
        // A timeout can occur after the provider accepted the message.
      }
      try {
        const result = await database("education_inquiries?id=eq." + row.id + "&notify_attempts=eq." + row.attempt + "&notified_at=is.null", {
          method: "PATCH",
          body: JSON.stringify({ notification_failure: failure, ...(failure === null ? { notified_at: new Date().toISOString() } : {}) }),
        });
        return result.ok && failure === null;
      } catch {
        return false;
      }
    }));
    const sent = results.filter(Boolean).length;
    return reply(200, { sent, pending: results.length - sent });
  }

  return async (request) => {
    const origin = request.headers.get("Origin");
    const origins = (env("INQUIRY_ALLOWED_ORIGINS") || "").split(",").map((value) => value.trim());
    const allowed = origin !== null && origins.includes(origin);
    const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
    if (allowed) headers["Access-Control-Allow-Origin"] = origin;
    const reply = (status, body = {}) => new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
    if (request.method === "OPTIONS" && allowed) {
      headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "content-type, apikey";
      return reply(204);
    }
    if (request.method !== "POST") return reply(405);
    try {
      if (new URL(request.url).searchParams.get("action") === "notify") return await notify(request, reply);
      if (!allowed) return reply(403);
      const version = env("INQUIRY_CONSENT_VERSION");
      const secret = env("INQUIRY_HMAC_SECRET");
      if (env("INQUIRY_ENABLED") !== "true" || !version || !secret) return reply(503);
      if (!request.headers.get("Content-Type")?.startsWith("application/json")) return reply(415);
      let raw;
      try { raw = await boundedJson(request); } catch { return reply(400); }
      const inquiry = validate(raw, version);
      if (!inquiry) return reply(400);
      const ipHeader = env("INQUIRY_TRUSTED_IP_HEADER");
      const ip = ipHeader && request.headers.get(ipHeader)?.trim();
      const result = await rpc("submit_education_inquiry", {
        p_request_id: raw.request_id,
        p_digest: await hmac(secret, version + "/" + JSON.stringify(inquiry)),
        p_inquiry: inquiry,
        p_consent: version,
        p_phone_bucket: "phone:" + await hmac(secret, inquiry.phone),
        p_client_bucket: ip && /^[0-9a-f:.]{3,45}$/i.test(ip) ? "ip:" + await hmac(secret, ip) : null,
      });
      if ([409, 429].includes(result.status)) return reply(result.status);
      if (!result.ok) return reply(503);
      const receipt = await result.json();
      if (typeof receipt !== "string" || !receipt) return reply(503);
      return reply(201, { receipt_id: receipt });
    } catch {
      return reply(503);
    }
  };
}
