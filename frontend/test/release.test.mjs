import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("donation dates keep the donor's selected local time when sent to the API", () => {
  const script = `
    import assert from "node:assert/strict";
    import { serializeDonationDates, formatLocalDateTime } from "./src/features/donations/donationDates.js";

    const dates = {
      title: "Rice",
      prepared_at: "",
      expiry_at: "2030-01-15T15:30",
      pickup_start_time: "2030-01-15T14:00",
      pickup_end_time: "2030-01-15T15:00",
    };
    const payload = serializeDonationDates(dates);
    assert.equal(payload.pickup_start_time, "2030-01-15T08:30:00.000Z");
    assert.equal(payload.pickup_end_time, "2030-01-15T09:30:00.000Z");
    assert.equal(payload.expiry_at, "2030-01-15T10:00:00.000Z");
    assert.equal(payload.prepared_at, "");
    assert.equal(formatLocalDateTime(payload.pickup_start_time), dates.pickup_start_time);
    assert.equal(payload.title, dates.title);
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { ...process.env, TZ: "Asia/Kolkata" },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
});

test("Vercel uses an HTTPS API rewrite ahead of SPA routes", () => {
  const script = `
    import assert from "node:assert/strict";
    import { config } from "./vercel.js";
    assert.equal(config.framework, "vite");
    assert.deepEqual(config.rewrites[0], {
      source: "/api/:path*",
      destination: "https://api.example.test/api/:path*",
    });
    assert.equal(config.rewrites[1].destination, "/index.html");
    const appRoute = new RegExp("^" + config.rewrites[1].source + "$");
    assert.ok(appRoute.test("/ngo/dashboard"));
    for (const path of ["/api/user/me", "/assets/index.js", "/favicon.svg", "/robots.txt"]) {
      assert.ok(!appRoute.test(path), path);
    }
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { ...process.env, KINDBITES_API_ORIGIN: "https://api.example.test/" },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
});
