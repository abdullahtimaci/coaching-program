// Pricing rules (CLAUDE.md): no product between $200 and $1,000; subscriptions ≤ $199/month;
// coaches can only set prices inside their licensed range.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEAD_ZONE, MAX_MONTHLY, PACKAGES, clampPrice, packageById, priceAllowed, priceStep, sanitizePackages } from "../src/lib/pricing";

test("every price in every licensed range obeys the dead zone and the monthly cap", () => {
  for (const p of PACKAGES) {
    for (let price = p.min; price <= p.max; price += 1) {
      assert.ok(priceAllowed(price, p.per), `${p.name} $${price}`);
    }
    assert.ok(p.min <= p.max, p.name);
  }
});

test("dead zone and monthly cap are enforced", () => {
  assert.ok(!priceAllowed(201) && !priceAllowed(500) && !priceAllowed(999));
  assert.ok(priceAllowed(200) && priceAllowed(1000) && priceAllowed(150));
  assert.ok(!priceAllowed(MAX_MONTHLY + 1, "month") && priceAllowed(149, "month"));
  assert.equal(DEAD_ZONE.below, 1000);
});

test("prices are clamped to the licensed range", () => {
  const clarity = packageById("clarity")!;
  assert.equal(clampPrice(clarity, 500), 1195, "dead-zone attempt snaps up to the range minimum");
  assert.equal(clampPrice(clarity, 99999), 1495);
  assert.equal(clampPrice(clarity, "1300.4"), 1300);
  assert.equal(clampPrice(clarity, "abc"), 1195);
  assert.equal(clampPrice(packageById("strategy")!, 350), 200, "strategy session capped at $200");
  assert.equal(clampPrice(packageById("circle")!, 250), 199, "Circle capped at $199/month");
});

test("slider steps land on allowed values at both ends", () => {
  for (const p of PACKAGES) {
    const step = priceStep(p);
    for (let v = p.min; v <= p.max; v += step) assert.ok(priceAllowed(v, p.per));
  }
});

test("untrusted package settings are sanitized", () => {
  const s = sanitizePackages({ clarity: { on: true, price: 400 }, hacked: { on: true, price: 1 }, vip: { on: "yes", price: 1e9 } });
  assert.deepEqual(s.clarity, { on: true, price: 1195 });
  assert.equal(s.vip.on, false);
  assert.equal(s.vip.price, 19999);
  assert.ok(!("hacked" in s));
  assert.equal(Object.keys(s).length, PACKAGES.length);
});
