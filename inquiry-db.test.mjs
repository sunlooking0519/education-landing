import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { PGlite } = require(process.env.EDUCATION_PGLITE || "@electric-sql/pglite");

test("PostgreSQL stores one receipt, enforces roles and preserves the inquiry after mail failure", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      grant usage on schema auth to authenticated;
      create function auth.jwt() returns jsonb language sql
        as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    `);
    for (const name of ["202612250001_education_inquiries.sql", "202612250002_education_inquiry_delivery.sql"]) {
      await db.exec(await readFile(new URL("./supabase/migrations/" + name, import.meta.url), "utf8"));
    }
    const request = randomUUID();
    const submit = (id, digest = "test-digest") => db.query(
      "select public.submit_education_inquiry($1,$2,$3,$4,$5,$6) as receipt",
      [id, digest, JSON.stringify({ name: "가상 신청자" }), "test-v1", "phone:test", "ip:test"],
    );
    await db.exec("set role service_role");
    const [{ receipt }] = (await submit(request)).rows;
    assert.equal((await submit(request)).rows[0].receipt, receipt);
    await assert.rejects(submit(request, "different"), { code: "PT409" });
    const record = (await db.query("select id, submitted_at, consent_at, consent_version, status from public.education_inquiries")).rows;
    assert.equal(record.length, 1);
    assert.equal(record[0].id, receipt);
    assert.deepEqual(record[0].consent_at, record[0].submitted_at);
    assert.equal(record[0].consent_version, "test-v1");
    assert.equal(record[0].status, "new");
    const claim = "select * from public.claim_education_notifications()";
    assert.deepEqual((await db.query(claim)).rows, [{ id: receipt, attempt: 1 }]);
    assert.equal((await db.query(claim)).rows.length, 0);
    await db.exec("update public.education_inquiries set notification_failure='provider_rejected', notify_after=now()");
    assert.deepEqual((await db.query(claim)).rows, [{ id: receipt, attempt: 2 }]);
    assert.equal((await db.query("select id from public.education_inquiries")).rows[0].id, receipt);
    await submit(randomUUID());
    await submit(randomUUID());
    await assert.rejects(submit(randomUUID()), { code: "PT429" });

    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from public.education_inquiries"), { code: "42501" });
    await assert.rejects(submit(randomUUID()), { code: "42501" });
    await db.exec("reset role; set role authenticated");
    assert.equal((await db.query("select * from public.education_inquiries")).rows.length, 0);
    assert.equal((await db.query("update public.education_inquiries set status='reviewing' returning id")).rows.length, 0);
    await db.exec(`set "request.jwt.claims" = '{"app_metadata":{"education_inquiry_admin":true}}'`);
    assert.equal((await db.query("select id from public.education_inquiries")).rows.length, 3);
    const updated = await db.query("update public.education_inquiries set status='reviewing', internal_note='확인' where id=$1 returning status", [receipt]);
    assert.equal(updated.rows[0].status, "reviewing");
    await assert.rejects(db.query("update public.education_inquiries set consent_version='changed'"), { code: "42501" });
    await assert.rejects(db.query("delete from public.education_inquiries"), { code: "42501" });
  } finally {
    await db.close();
  }
});
