import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import React, { act, useEffect, useLayoutEffect } from "react";
import { renderToString } from "react-dom/server";
import { JSDOM } from "jsdom";
import ts from "typescript";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "https://example.com", pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.sessionStorage = dom.window.sessionStorage;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot, hydrateRoot } = await import("react-dom/client");
const h = React.createElement;

function source(path, mocks = {}) {
  const filename = fileURLToPath(new URL(`../${path}`, import.meta.url));
  const resolveModule = createRequire(filename);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) => Object.hasOwn(mocks, name) ? mocks[name] : resolveModule(name), loaded, loaded.exports);
  return loaded.exports;
}

function account(name, addressIds = ["home", "work"]) {
  return {
    profile: { name, email: `${name}@example.com`, phone: "9876543210", isVerified: true },
    addresses: addressIds.map((id, index) => ({ id, label: id, name, phone: "9876543210", street: "Test Street", apartment: "", city: "Delhi", state: "Delhi", pincode: "110001", isDefault: index === 0 })),
  };
}

function harness({ strict = false, hydrate = false, initialUser = null } = {}) {
  sessionStorage.clear();
  const requests = [];
  let auth = initialUser ? { isSignedIn: true, user: { id: initialUser } } : { isSignedIn: undefined, user: undefined };
  const profile = source("components/checkout/order-profile.tsx", {
    "@/lib/client-api": { apiRequest: (url, init) => new Promise((resolve, reject) => requests.push({ url, ...init, resolve, reject })) },
  });
  const Session = source("components/auth/order-session-provider.tsx", {
    "@clerk/nextjs": { useUser: () => auth }, "@/components/checkout/order-profile": profile,
  }).default;
  let context;
  let mounts = 0;
  const commits = [];
  function Page() {
    const value = profile.useOrderProfile();
    useLayoutEffect(() => { context = value; commits.push(value.profile?.name ?? null); });
    useEffect(() => { mounts += 1; }, []);
    return h("main", null, h("input", { defaultValue: "", "aria-label": "Draft" }), h("output", null, value.profile?.name ?? "guest"));
  }
  function tree() {
    const page = h(Session, { enabled: true }, h(Page));
    return strict ? h(React.StrictMode, null, page) : page;
  }
  const container = document.createElement("div");
  document.body.append(container);
  if (hydrate) container.innerHTML = renderToString(tree());
  const serverInput = container.querySelector("input");
  const errors = [];
  let root;
  return {
    requests, container, serverInput, commits, errors,
    get context() { return context; },
    get mounts() { return mounts; },
    async start() {
      await act(async () => {
        if (hydrate) root = hydrateRoot(container, tree(), { onRecoverableError: (error) => errors.push(error) });
        else { root = createRoot(container); root.render(tree()); }
      });
    },
    async user(id) {
      auth = id ? { isSignedIn: true, user: { id } } : { isSignedIn: false, user: null };
      await act(async () => { root.render(tree()); });
    },
    async resolve(request, data) { await act(async () => { request.resolve(data); }); },
    async close() { await act(async () => { root.unmount(); }); container.remove(); },
  };
}

test("auth resolution preserves page DOM, input and mount count", async () => {
  const app = harness();
  try {
    await app.start();
    const input = app.container.querySelector("input");
    input.value = "Keep my selection";
    assert.equal(app.requests.length, 0);
    await app.user("user-a");
    assert.equal(app.context.loading, true);
    await app.resolve(app.requests[0], account("Alice"));
    await app.user("user-a");
    assert.equal(app.requests.length, 1);
    assert.equal(app.container.querySelector("input"), input);
    assert.equal(input.value, "Keep my selection");
    assert.equal(app.mounts, 1);
    assert.equal(app.context.profile.name, "Alice");
    assert.equal(app.context.loading, false);
    await app.user(null);
    assert.equal(app.context.profile, null);
    assert.deepEqual(app.context.addresses, []);
    assert.equal(app.context.loading, false);
    assert.equal(app.container.querySelector("input"), input);
    assert.equal(app.mounts, 1);
  } finally { await app.close(); }
});

test("SSR hydration and subsequent sign-in preserve server-rendered elements", async () => {
  const app = harness({ hydrate: true });
  try {
    await app.start();
    await app.user("user-a");
    await app.resolve(app.requests[0], account("Alice"));
    assert.equal(app.container.querySelector("input"), app.serverInput);
    assert.deepEqual(app.errors, []);
    assert.equal(app.mounts, 1);
  } finally { await app.close(); }
});

test("switching users clears private data immediately and rejects late reads", async () => {
  const app = harness({ initialUser: "user-a" });
  try {
    await app.start();
    const oldRequest = app.requests[0];
    await app.user("user-b");
    assert.equal(oldRequest.signal.aborted, true);
    assert.equal(app.context.profile, null);
    assert.deepEqual(app.context.addresses, []);
    assert.equal(app.context.selectedAddress, null);
    assert.equal(app.context.loading, true);
    await app.resolve(app.requests[1], account("Bob", ["b-home"]));
    await app.resolve(oldRequest, account("Alice"));
    assert.equal(app.context.profile.name, "Bob");
    assert.equal(app.context.selectedAddress.id, "b-home");
    assert.equal(app.context.error, "");
    assert.equal(app.mounts, 1);
  } finally { await app.close(); }
});

test("signing out aborts refreshes and saves without restoring old account data", async () => {
  const app = harness({ initialUser: "user-a" });
  try {
    await app.start();
    await app.resolve(app.requests[0], account("Alice"));
    let refresh;
    let save;
    let rejectedSave;
    await act(async () => {
      refresh = app.context.refresh();
      save = app.context.saveAddress(account("Alice").addresses[0]);
      rejectedSave = assert.rejects(save, (error) => error.name === "AbortError");
    });
    const readRequest = app.requests[1];
    const saveRequest = app.requests[2];
    await app.user(null);
    assert.equal(readRequest.signal.aborted, true);
    assert.equal(saveRequest.signal.aborted, true);
    await act(async () => {
      readRequest.resolve(account("Old Alice"));
      saveRequest.resolve({ ...account("Old Alice"), savedAddressId: "work" });
      await refresh;
      await rejectedSave;
    });
    assert.equal(app.context.profile, null);
    assert.equal(app.context.saving, false);
    assert.equal(app.context.loading, false);
    assert.equal(app.context.error, "");
  } finally { await app.close(); }
});

test("returning to the same user cannot reuse responses from their previous session", async () => {
  const app = harness({ initialUser: "user-a" });
  try {
    await app.start();
    const oldA = app.requests[0];
    await app.user("user-b");
    const oldB = app.requests[1];
    await app.user("user-a");
    await app.resolve(app.requests[2], account("Current Alice"));
    await app.resolve(oldA, account("Old Alice"));
    await app.resolve(oldB, account("Bob"));
    assert.equal(app.context.profile.name, "Current Alice");
    assert.equal(app.mounts, 1);
  } finally { await app.close(); }
});

test("saved address selection survives refresh and saving a new address", async () => {
  const app = harness({ initialUser: "user-a" });
  try {
    sessionStorage.setItem("rose-rift-address-user-a", "work");
    await app.start();
    await app.resolve(app.requests[0], account("Alice"));
    assert.equal(app.context.selectedAddress.id, "work");
    let refresh;
    await act(async () => { refresh = app.context.refresh(); });
    await app.resolve(app.requests[1], account("Alice"));
    await refresh;
    assert.equal(app.context.selectedAddress.id, "work");
    let save;
    await act(async () => { save = app.context.saveAddress(account("Alice", ["new"]).addresses[0]); });
    await app.resolve(app.requests[2], { ...account("Alice", ["home", "work", "new"]), savedAddressId: "new" });
    await save;
    assert.equal(app.context.selectedAddress.id, "new");
    assert.equal(sessionStorage.getItem("rose-rift-address-user-a"), "new");
    await act(async () => { refresh = app.context.refresh(); });
    await app.resolve(app.requests[3], account("Alice", ["home"]));
    await refresh;
    assert.equal(app.context.selectedAddress.id, "home");
  } finally { await app.close(); }
});

test("Strict Mode cleanup cancels its first request and keeps the next request usable", async () => {
  const app = harness({ strict: true, initialUser: "user-a" });
  try {
    await app.start();
    assert.equal(app.requests.length, 2);
    assert.equal(app.requests[0].signal.aborted, true);
    const initialMounts = app.mounts;
    await app.resolve(app.requests[1], account("Alice"));
    await app.resolve(app.requests[0], account("Stale Alice"));
    assert.equal(app.context.profile.name, "Alice");
    assert.equal(app.context.error, "");
    assert.equal(app.context.loading, false);
    await app.user("user-b");
    await app.resolve(app.requests[2], account("Bob"));
    assert.equal(app.context.profile.name, "Bob");
    assert.equal(app.mounts, initialMounts);
  } finally { await app.close(); }
});

for (const [path, selector] of [["components/home/home-animations.tsx", "data-reveal"], ["components/contact/contact-animations.tsx", "data-contact-reveal"]]) {
  test(`${path}: hydration never hides content already in the viewport`, async () => {
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = `<div ${selector}>Visible</div><div ${selector}>Below fold</div>`;
    const [visible, below] = container.children;
    visible.getBoundingClientRect = () => ({ top: 10 });
    below.getBoundingClientRect = () => ({ top: window.innerHeight + 100 });
    const sets = [];
    const batches = [];
    const animation = source(path, {
      gsap: {
        registerPlugin() {},
        matchMedia: () => ({ add: (_query, setup) => setup(), revert() {} }),
        utils: { toArray: (query) => [...container.querySelectorAll(query)] },
        set: (elements) => sets.push(elements),
      },
      "gsap/ScrollTrigger": { ScrollTrigger: { batch: (elements) => batches.push(elements), refresh() {} } },
    }).default;
    const root = createRoot(container.appendChild(document.createElement("div")));
    try {
      await act(async () => { root.render(h(animation)); });
      assert.deepEqual(sets, [[below]]);
      assert.deepEqual(batches, [[below]]);
      assert.equal(visible.style.opacity, "");
    } finally { await act(async () => { root.unmount(); }); container.remove(); }
  });
}

test("entrance CSS compiles and the hero hydrates with its animation classes already present", async () => {
  const resolveModule = createRequire(import.meta.url);
  const { transform } = resolveModule("lightningcss");
  const compiled = transform({ filename: "page-entrance.module.css", code: readFileSync(new URL("../components/common/page-entrance.module.css", import.meta.url)), cssModules: true, minify: true });
  const classes = Object.fromEntries(Object.entries(compiled.exports).map(([key, value]) => [key, value.name]));
  assert.match(compiled.code.toString(), /prefers-reduced-motion:no-preference/);
  const Hero = source("components/home/hero.tsx", {
    "@/public/home/hero_bg.png": { src: "/hero-test.png", width: 2517, height: 1079 },
    "@/public/home/hero_bg_mb.png": { src: "/hero-mobile-test.png", width: 1401, height: 2516 },
    "@/components/common/page-entrance.module.css": classes,
    "@/components/common/banner-image": source("components/common/banner-image.tsx").default,
    "lucide-react": { ArrowRight: () => h("svg") },
  }).default;
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(h(Hero));
  const hero = container.querySelector("#home");
  assert.ok(container.querySelector(`.${classes.homeImage}`));
  assert.ok(container.querySelector(`.${classes.homeContent}`));
  const errors = [];
  let root;
  try {
    await act(async () => { root = hydrateRoot(container, h(Hero), { onRecoverableError: (error) => errors.push(error) }); });
    assert.equal(container.querySelector("#home"), hero);
    assert.deepEqual(errors, []);
    assert.equal(container.querySelector("[data-hero-image]").style.opacity, "");
  } finally { await act(async () => { root.unmount(); }); container.remove(); }
});
