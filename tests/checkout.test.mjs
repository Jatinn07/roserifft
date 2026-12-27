import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";

function source(path, mocks = {}) {
  const filename = fileURLToPath(new URL(`../${path}`, import.meta.url));
  const resolveModule = createRequire(filename);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const loaded = { exports: {} };
  const imports = (name) => name === "server-only" ? {} : Object.hasOwn(mocks, name) ? mocks[name] : resolveModule(name);
  new Function("require", "module", "exports", compiled)(imports, loaded, loaded.exports);
  return loaded.exports;
}

const money = source("lib/money.ts");
const http = source("lib/server/http.ts");
const paymentSource = source("lib/server/payments.ts", {
  "@/db": {}, "@/db/schema/orders": {}, "@/lib/money": money, "./http": http, "./razorpay": {},
});
const fixture = { id: "pay_Test123", order_id: "order_Test123", status: "captured", amount: 149950, currency: "INR", amount_refunded: 0, method: "upi" };

test("rupees convert exactly, including decimal edge cases", () => {
  for (const [rupees, paise] of [["1499.50", 149950], ["0.29", 29], ["1.01", 101], ["250", 25000], ["0", 0], ["9999999999.99", 999999999999]]) {
    assert.equal(money.rupeesToPaise(rupees), paise);
    assert.equal(money.rupeesToPaise(money.paiseToRupees(paise)), paise);
  }
  assert.equal(money.paiseToRupees(149950), "1499.50");
});

test("money rejects negative, fractional paise and unsafe amounts", () => {
  for (const value of ["-1", "1.001", "1e3", "Infinity", "NaN", "", "9007199254740992"]) assert.throws(() => money.rupeesToPaise(value));
  for (const value of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => money.paiseToRupees(value));
});

test("payment payloads require a valid order, currency and whole paise", () => {
  assert.equal(paymentSource.parsePayment(fixture).amount, 149950);
  for (const change of [{ amount: 1.5 }, { amount: -1 }, { currency: "USD" }, { order_id: null }, { id: "invalid" }, { status: "paid" }, { amount_refunded: 149951 }]) {
    assert.throws(() => paymentSource.parsePayment({ ...fixture, ...change }));
  }
});

test("duplicate capture and late failure preserve captured payment", () => {
  const first = paymentSource.paymentValues(paymentSource.parsePayment(fixture));
  const existing = { ...first, orderId: "local-order", id: "local-payment" };
  const duplicate = paymentSource.paymentValues(paymentSource.parsePayment(fixture), existing);
  const lateFailure = paymentSource.paymentValues(paymentSource.parsePayment({ ...fixture, status: "failed", error_code: "BAD_REQUEST_ERROR" }), existing);
  assert.equal(duplicate.capturedAt, first.capturedAt);
  assert.equal(lateFailure.status, "captured");
  assert.equal(lateFailure.failureCode, null);
  assert.equal(lateFailure.amount, "1499.50");
});

test("stale capture cannot erase a refund", () => {
  const refunded = paymentSource.paymentValues(paymentSource.parsePayment({ ...fixture, status: "refunded", amount_refunded: 149950 }));
  const stale = paymentSource.paymentValues(paymentSource.parsePayment(fixture), refunded);
  assert.equal(stale.status, "refunded");
  assert.equal(stale.refundedAmount, "1499.50");
});

test("partial refunds retain exact rupees", () => {
  const values = paymentSource.paymentValues(paymentSource.parsePayment({ ...fixture, amount_refunded: 29 }));
  assert.equal(values.status, "captured");
  assert.equal(values.refundedAmount, "0.29");
});

const product = { slug: "test-ring", image: "ring.png", name: "Test Ring", price: "1,499.50", finishOptions: [{ name: "Gold" }], sizeOptions: ["7"] };
const validation = source("lib/checkout-validation.ts", { "@/components/product/products": { products: [product] } });
const selection = { slug: "test-ring", quantity: 2, finish: "Gold", size: "7", giftWrap: true };

test("checkout uses catalogue prices and validates options and quantities", () => {
  assert.equal(validation.checkoutItems([{ ...selection, price: "0.01" }])[0].price, "1,499.50");
  for (const change of [{ slug: "missing" }, { quantity: 0 }, { quantity: 1.5 }, { finish: "Silver" }, { size: "9" }, { giftWrap: "true" }]) {
    assert.throws(() => validation.checkoutItems([{ ...selection, ...change }]));
  }
  assert.throws(() => validation.checkoutItems([{ ...selection, quantity: 99 }, { ...selection, quantity: 2 }]));
});

const webhookSecret = "checkout-test-webhook-secret";

function webhook(syncPayment, getRazorpay = () => ({})) {
  return source("app/api/webhooks/razorpay/route.ts", { "@/lib/server/http": http, "@/lib/server/payments": { syncPayment }, "@/lib/server/razorpay": { getRazorpay } });
}

function webhookRequest(body, signature) {
  const raw = JSON.stringify(body);
  return new Request("https://example.com/api/webhooks/razorpay", { method: "POST", body: raw, headers: { "x-razorpay-signature": signature ?? createHmac("sha256", webhookSecret).update(raw).digest("hex") } });
}

test("webhook rejects an invalid signature before touching orders", async () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = webhookSecret;
  let called = false;
  const route = webhook(async () => { called = true; });
  const response = await route.POST(webhookRequest({ event: "payment.captured", payload: { payment: { entity: fixture } } }, "0".repeat(64)));
  assert.equal(response.status, 400);
  assert.equal(called, false);
});

test("signed capture, failure and paid events reach payment synchronization", async () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = webhookSecret;
  const received = [];
  const route = webhook(async (payment) => { received.push(payment); });
  for (const event of ["payment.captured", "payment.failed", "order.paid"]) {
    const response = await route.POST(webhookRequest({ event, payload: { payment: { entity: fixture } } }));
    assert.equal(response.status, 200);
  }
  assert.equal(received.length, 3);
  assert.deepEqual(received[0], fixture);
});

test("refund webhook fetches the current payment", async () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = webhookSecret;
  const refunded = { ...fixture, status: "refunded", amount_refunded: 149950 };
  let received;
  const route = webhook(async (payment) => { received = payment; }, () => ({ payments: { fetch: async (id) => { assert.equal(id, fixture.id); return refunded; } } }));
  const response = await route.POST(webhookRequest({ event: "refund.processed", payload: { refund: { entity: { payment_id: fixture.id } } } }));
  assert.equal(response.status, 200);
  assert.deepEqual(received, refunded);
});

const apiSecret = "checkout-test-api-secret";
const localOrder = { reference: "RR-0123456789ABCDEF", razorpayOrderId: fixture.order_id, total: "1499.50", paymentMethod: "online" };

function verification(payment, overrides = {}) {
  return source("app/api/checkout/verify/route.ts", {
    "@/lib/server/account": { requireUser: async () => ({ id: "signed-in-user" }) },
    "@/lib/server/http": http, "@/lib/money": money,
    "@/lib/server/orders": { orderResponse: (value) => value },
    "@/lib/server/payments": { ownedOrder: async () => localOrder, parsePayment: paymentSource.parsePayment, syncPayment: async (value) => ({ confirmed: value.status === "captured" }) },
    "@/lib/server/razorpay": { razorpayConfig: () => ({ keySecret: apiSecret }), getRazorpay: () => ({ payments: { fetch: async () => payment, capture: async () => ({ ...payment, status: "captured" }) } }) },
    ...overrides,
  });
}

function verificationRequest(change = {}) {
  return new Request("https://example.com/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://example.com" }, body: JSON.stringify({
    reference: localOrder.reference, razorpay_order_id: fixture.order_id, razorpay_payment_id: fixture.id,
    razorpay_signature: createHmac("sha256", apiSecret).update(`${fixture.order_id}|${fixture.id}`).digest("hex"), ...change,
  }) });
}

test("verification checks signatures, order IDs and amounts", async () => {
  assert.equal((await verification(fixture).POST(verificationRequest({ razorpay_signature: "0".repeat(64) }))).status, 400);
  assert.equal((await verification(fixture).POST(verificationRequest({ razorpay_order_id: "order_Other" }))).status, 400);
  assert.equal((await verification({ ...fixture, amount: 1 }).POST(verificationRequest())).status, 400);
  assert.equal((await verification({ ...fixture, order_id: "order_Other" }).POST(verificationRequest())).status, 400);
});

test("verified captured and authorized payments confirm only after capture", async () => {
  for (const status of ["captured", "authorized"]) {
    const response = await verification({ ...fixture, status }).POST(verificationRequest());
    assert.equal(response.status, 200);
    assert.equal((await response.json()).confirmed, true);
  }
});

test("unconfirmed payment stays pending when capture fails", async () => {
  const response = await verification(fixture, {
    "@/lib/server/razorpay": { razorpayConfig: () => ({ keySecret: apiSecret }), getRazorpay: () => ({ payments: { fetch: async () => ({ ...fixture, status: "authorized" }), capture: async () => { throw new Error("Capture unavailable"); } } }) },
  }).POST(verificationRequest());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).confirmed, false);
});

test("verification enforces ownership and rejects cross-origin submissions", async () => {
  const route = verification(fixture, { "@/lib/server/payments": { ownedOrder: async () => { throw new http.HttpError(404, "Not found"); } } });
  assert.equal((await route.POST(verificationRequest())).status, 404);
  const request = verificationRequest();
  request.headers.set("Origin", "https://other.example");
  assert.equal((await verification(fixture).POST(request)).status, 403);
});

test("an online order cannot be confirmed using fulfilment status alone", () => {
  const service = source("lib/server/orders.ts", {
    "@/db": {}, "@/db/schema/orders": {}, "@/db/schema/users": {}, "@/lib/account-validation": {},
    "@/lib/checkout-validation": {}, "@/lib/money": money, "@/components/product/products": {},
    "@/components/checkout/checkout-order": {}, "./account": {}, "./http": http, "./razorpay": {}, "./payments": {},
  });
  const order = { status: "confirmed", paymentStatus: "pending", paymentMethod: "online" };
  assert.equal(service.orderResponse(order).confirmed, false);
  assert.equal(service.orderResponse({ ...order, paymentStatus: "paid" }).confirmed, true);
  assert.equal(service.orderResponse({ ...order, paymentMethod: "delivery" }).confirmed, true);
  assert.equal(service.orderResponse({ ...order, status: "cancelled", paymentStatus: "paid" }).confirmed, false);
});
