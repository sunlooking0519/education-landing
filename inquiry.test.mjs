import assert from "node:assert/strict";
import { test } from "node:test";
import { createHandler } from "./supabase/functions/education-inquiry/handler.mjs";

const origin = "https://preview.example";
const endpoint = "https://edge.example/education-inquiry";
const settings = {
  INQUIRY_ENABLED: "true",
  INQUIRY_ALLOWED_ORIGINS: origin,
  INQUIRY_CONSENT_VERSION: "test-v1",
  INQUIRY_HMAC_SECRET: "only-for-testing",
  INQUIRY_NOTIFY_SECRET: "test-notify",
  INQUIRY_NOTIFY_FROM: "sender@example.com",
  INQUIRY_NOTIFY_TO: "recipient@example.com",
  INQUIRY_OPERATOR_URL: "https://supabase.com/dashboard/project/testproject/editor",
  RESEND_API_KEY: "test-mail",
  SUPABASE_URL: "https://database.example",
  SUPABASE_SERVICE_ROLE_KEY: "test-service",
};
const sample = {
  request_id: "1d4f87d0-f461-4f64-890f-3fdf35a6c540", consent: true, consent_version: "test-v1",
  name: "테스트", phone: "+82 10-0000-0000", kind: "organization", organization: "테스트 학교",
  audience: "중·고등", programs: ["gaat"], attribution: { source: "naver_blog", campaign: "arbitrary" },
};
const post = (overrides = {}, source = origin) => new Request(endpoint, {
  method: "POST", headers: { Origin: source, "Content-Type": "application/json" },
  body: JSON.stringify({ ...sample, ...overrides }),
});

test("accepts consent, normalizes contacts, filters tracking, and returns a receipt", async () => {
  const calls = [];
  const stored = new Map();
  const handler = createHandler((key) => settings[key], async (url, options) => {
    calls.push(JSON.parse(options.body));
    assert(url.endsWith("/rpc/submit_education_inquiry"));
    assert.equal(options.headers.Authorization, "Bearer test-service");
    const body = JSON.parse(options.body);
    if (!stored.has(body.p_request_id)) stored.set(body.p_request_id, "test-receipt");
    return Response.json(stored.get(body.p_request_id));
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await handler(post());
    assert.equal(response.status, 201);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
    assert.deepEqual(await response.json(), { receipt_id: "test-receipt" });
  }
  assert.deepEqual(calls[0], calls[1]);
  assert.equal(stored.size, 1);
  assert.equal(calls[0].p_inquiry.phone, "01000000000");
  assert.deepEqual(calls[0].p_inquiry.attribution, { source: "naver_blog" });
  assert(!calls[0].p_phone_bucket.includes("01000000000"));
});

test("preflight, blocked origin, draft, consent, spam, organization, and invalid programs", async () => {
  const handler = createHandler((key) => settings[key], () => assert.fail("Rejected requests must not reach the DB"));
  assert.equal((await handler(new Request(endpoint, { method: "OPTIONS", headers: { Origin: origin } }))).status, 204);
  assert.equal((await handler(post({}, "https://wrong.example"))).status, 403);
  for (const values of [
    { consent: false }, { consent_version: "old" }, { organization: "" }, { website: "spam" },
    { programs: [] }, { programs: ["gaat", "undecided"] }, { phone: "invalid" }, { message: "a".repeat(25000) },
  ]) assert.equal((await handler(post(values))).status, 400);
  const draft = createHandler((key) => key === "INQUIRY_ENABLED" ? "false" : settings[key]);
  assert.equal((await draft(post())).status, 503);
});

test("relays rate limit and retry conflict without false confirmation", async () => {
  for (const status of [409, 429, 503]) {
    const handler = createHandler((key) => settings[key], () => new Response(null, { status }));
    const response = await handler(post());
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), {});
  }
});

test("notification requires a secret and retries without exposing contact details", async () => {
  const calls = [];
  let fail = true;
  const handler = createHandler((key) => settings[key], async (url, options) => {
    calls.push([url, options]);
    if (url.endsWith("claim_education_notifications")) return Response.json([{ id: sample.request_id, attempt: fail ? 1 : 2 }]);
    if (url.startsWith("https://api.resend.com")) return new Response(null, { status: fail ? 503 : 200 });
    assert.match(url, /notify_attempts=eq\.[12]&notified_at=is\.null$/);
    return new Response(null, { status: 204 });
  });
  const notify = (token) => handler(new Request(endpoint + "?action=notify", {
    method: "POST", headers: { Authorization: "Bearer " + token },
  }));
  assert.equal((await notify("wrong")).status, 401);
  assert.equal(calls.length, 0);
  assert.deepEqual(await (await notify("test-notify")).json(), { sent: 0, pending: 1 });
  assert.deepEqual(JSON.parse(calls[2][1].body), { notification_failure: "provider_rejected" });
  fail = false;
  assert.deepEqual(await (await notify("test-notify")).json(), { sent: 1, pending: 0 });
  assert.equal(calls[1][1].headers["Idempotency-Key"], calls[4][1].headers["Idempotency-Key"]);
  assert(!calls[4][1].body.includes(sample.phone));
  assert(JSON.parse(calls[4][1].body).text.includes(settings.INQUIRY_OPERATOR_URL));
  assert.equal(JSON.parse(calls[5][1].body).notification_failure, null);
});
