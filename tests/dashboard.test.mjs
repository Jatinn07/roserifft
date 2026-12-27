import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import React, { act } from "react";
import { renderToString } from "react-dom/server";
import { JSDOM } from "jsdom";
import ts from "typescript";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://example.com" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");
const h = React.createElement;

function source(path, mocks = {}) {
  const filename = fileURLToPath(new URL(`../${path}`, import.meta.url));
  const resolveModule = createRequire(filename);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) => name === "server-only" ? {} : Object.hasOwn(mocks, name) ? mocks[name] : resolveModule(name), loaded, loaded.exports);
  return loaded.exports;
}

const link = ({ href, children, onClick, className, ...props }) => h("a", { href, onClick, className, "aria-label": props["aria-label"], "aria-current": props["aria-current"] }, children);
const http = source("lib/server/http.ts");
const orderHelpers = source("lib/customer-orders.ts");
const filters = source("lib/server/customer-orders.ts", { "@/db": {}, "@/db/schema/orders": {}, "./payments": {}, "./http": http });

test("order filters reject invalid status values and unsafe pages", () => {
  assert.deepEqual(filters.orderFilters(new URL("https://example.com/api/account/orders")), { filter: "all", page: 1 });
  assert.deepEqual(filters.orderFilters(new URL("https://example.com?filter=active&page=2")), { filter: "active", page: 2 });
  for (const query of ["filter=unknown", "page=0", "page=-1", "page=1.5", "page=100000", "page=1e2"]) {
    assert.throws(() => filters.orderFilters(new URL(`https://example.com?${query}`)), (error) => error.status === 400);
  }
});

test("order list API derives its owner from the session and disables caching", async () => {
  let query;
  const route = source("app/api/account/orders/route.ts", {
    "@/lib/server/account": { requireUser: async () => ({ id: "signed-in-owner" }) }, "@/lib/server/http": http,
    "@/lib/server/customer-orders": { orderFilters: filters.orderFilters, customerOrders: async (...args) => { query = args; return { orders: [], counts: { all: 0 } }; } },
  });
  const response = await route.GET(new Request("https://example.com/api/account/orders?userId=someone-else&filter=completed&page=3"));
  assert.equal(response.status, 200);
  assert.deepEqual(query, ["signed-in-owner", "completed", 3]);
  assert.match(response.headers.get("cache-control"), /private, no-store/);
});

test("order APIs reject signed-out requests before querying customer records", async () => {
  let queried = false;
  const route = source("app/api/account/orders/route.ts", {
    "@/lib/server/account": { requireUser: async () => { throw new http.HttpError(401, "Sign in"); } }, "@/lib/server/http": http,
    "@/lib/server/customer-orders": { orderFilters: filters.orderFilters, customerOrders: async () => { queried = true; } },
  });
  assert.equal((await route.GET(new Request("https://example.com/api/account/orders"))).status, 401);
  assert.equal(queried, false);
});

test("order detail API scopes reference lookups to the authenticated owner", async () => {
  const route = source("app/api/account/orders/[reference]/route.ts", {
    "@/lib/server/account": { requireUser: async () => ({ id: "owner-a" }) }, "@/lib/server/http": http,
    "@/lib/server/customer-orders": { customerOrder: async (owner, reference) => { assert.equal(owner, "owner-a"); assert.equal(reference, "RR-0123456789ABCDEF"); throw new http.HttpError(404, "This order could not be found."); } },
  });
  const response = await route.GET(new Request("https://example.com"), { params: Promise.resolve({ reference: "RR-0123456789ABCDEF" }) });
  assert.equal(response.status, 404);
});

test("cancellation support links include the order reference without modifying an order", () => {
  const url = new URL(orderHelpers.orderSupportHref("RR-0123456789ABCDEF", true), "https://example.com");
  assert.equal(url.pathname, "/contact");
  assert.equal(url.searchParams.get("order"), "RR-0123456789ABCDEF");
  assert.equal(url.searchParams.get("inquiry"), "order");
  assert.equal(url.searchParams.get("request"), "cancellation");
  assert.equal(url.hash, "#contact-form");
});

function accountButton(signOut, signedIn = true) {
  const clerk = { useClerk: () => ({ signOut }), UserAvatar: () => h("span", { "data-clerk-avatar": true }), useUser: () => ({ isLoaded: true, isSignedIn: signedIn, user: { fullName: "Alice", primaryEmailAddress: { emailAddress: "alice@example.com" } } }) };
  const SignOut = source("components/auth/sign-out-button.tsx", { "@clerk/nextjs": clerk }).default;
  return source("components/auth/account-button.tsx", {
    "next/link": link,
    "@clerk/nextjs": clerk, "./sign-out-button": SignOut,
    "@/components/checkout/order-profile": { useOrderProfile: () => ({ profile: { name: "Alice", email: "alice@example.com" } }) },
  }).default;
}

test("avatar menu has exactly Dashboard and Sign out; navigation and Escape close it", async () => {
  let signOutCalls = 0;
  const Button = accountButton(async (options) => { assert.deepEqual(options, { redirectUrl: "/" }); signOutCalls += 1; });
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  try {
    await act(async () => { root.render(h(Button)); });
    assert.deepEqual([...container.querySelectorAll("a,button")].map((node) => node.textContent), ["Dashboard", "Sign out"]);
    assert.equal(container.querySelectorAll("[data-clerk-avatar]").length, 1);
    const details = container.querySelector("details");
    const dashboard = container.querySelector("a");
    assert.equal(dashboard.getAttribute("href"), "/account");
    dashboard.addEventListener("click", (event) => event.preventDefault());
    details.open = true;
    await act(async () => { dashboard.click(); });
    assert.equal(details.open, false);
    details.open = true;
    await act(async () => { document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    assert.equal(details.open, false);
    await act(async () => { container.querySelector("button").click(); });
    assert.equal(signOutCalls, 1);
  } finally { await act(async () => { root.unmount(); }); container.remove(); }
});

test("failed sign-out gives a retryable error", async () => {
  const Button = accountButton(async () => { throw new Error("Network failed"); });
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  try {
    await act(async () => { root.render(h(Button)); });
    await act(async () => { container.querySelector("button").click(); });
    assert.match(container.querySelector('[role="alert"]').textContent, /try signing out again/i);
    assert.equal(container.querySelector("button").disabled, false);
  } finally { await act(async () => { root.unmount(); }); container.remove(); }
});

test("signed-out avatar sends users to sign-in with a dashboard return URL", () => {
  const Button = accountButton(async () => {}, false);
  assert.match(renderToString(h(Button)), /redirect=%2Faccount/);
});

test("nested order pages keep the Orders navigation item active", () => {
  const Shell = source("components/account/account-shell.tsx", {
    "next/link": link, "next/navigation": { usePathname: () => "/account/orders/RR-0123456789ABCDEF" },
    "@clerk/nextjs": { UserAvatar: () => h("span", { "data-clerk-avatar": true }) },
    "@/components/auth/sign-out-button": () => h("button", null, "Sign out"),
    "@/components/checkout/order-profile": { useOrderProfile: () => ({ profile: { name: "Alice", email: "alice@example.com" } }) },
  }).default;
  const container = document.createElement("div");
  container.innerHTML = renderToString(h(Shell, null, "Order details"));
  const active = container.querySelectorAll('nav [aria-current="page"]');
  assert.equal(active.length, 1);
  assert.equal(active[0].getAttribute("href"), "/account/orders");
  assert.equal(container.querySelector("aside button:last-of-type").textContent, "Sign out");
  assert.equal(container.querySelectorAll("aside [data-clerk-avatar]").length, 1);
});

test("unpaid online orders are unavailable through dashboard detail URLs", async () => {
  let queried = false;
  const service = source("lib/server/customer-orders.ts", {
    "@/db": { getDb: () => { queried = true; } }, "@/db/schema/orders": {}, "./http": http,
    "./payments": { ownedOrder: async () => ({ paymentMethod: "online", paymentStatus: "pending", status: "pending" }) },
  });
  await assert.rejects(() => service.customerOrder("owner-a", "RR-0123456789ABCDEF"), (error) => error.status === 404);
  assert.equal(queried, false);
});

test("support form displays the cancellation reference and editable request message", () => {
  const Form = source("components/contact/contact-form.tsx").default;
  const container = document.createElement("div");
  container.innerHTML = renderToString(h(Form, { orderNumber: "RR-0123456789ABCDEF", inquiry: "order", cancellation: true }));
  assert.equal(container.querySelector('[name="orderNumber"]').value, "RR-0123456789ABCDEF");
  assert.equal(container.querySelector('[name="inquiry"]').value, "order");
  assert.match(container.querySelector("textarea").value, /request cancellation of order RR-0123456789ABCDEF/);
  assert.equal(container.querySelector("textarea").readOnly, false);
});
