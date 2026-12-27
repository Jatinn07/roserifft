import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import React from "react";
import { renderToString } from "react-dom/server";
import { JSDOM } from "jsdom";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const h = React.createElement;

function files(directory) {
  return readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

function source(relative, mocks = {}) {
  const filename = path.join(root, relative);
  const resolveModule = createRequire(filename);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)((name) => Object.hasOwn(mocks, name) ? mocks[name] : resolveModule(name), loaded, loaded.exports);
  return loaded.exports;
}

const catalog = source("components/product/products.ts", { "@/components/home/products": source("components/home/products.ts") });
const policies = source("lib/policies.ts");
const store = source("lib/store-info.ts");
const sourceFiles = [...files("app"), ...files("components"), ...files("lib")].filter((file) => /\.tsx?$/.test(file));

test("catalogue products have unique identities, valid prices and existing images", () => {
  assert.equal(new Set(catalog.products.map((item) => item.slug)).size, catalog.products.length);
  assert.equal(new Set(catalog.products.map((item) => item.sku)).size, catalog.products.length);
  for (const product of catalog.products) {
    assert.ok(Number(product.price.replaceAll(",", "")) > 0, product.slug);
    for (const image of [catalog.productImageSource(product.image), ...product.gallery.map((item) => item.src)]) {
      assert.ok(existsSync(path.join(root, "public", image)), `${product.slug}: ${image}`);
    }
  }
});

test("literal internal navigation links resolve to implemented pages", () => {
  const routes = files("app").filter((file) => file.endsWith("/page.tsx")).map((file) => file.slice(4, -9).split("/").filter((part) => !part.startsWith("(")).join("/"));
  const patterns = routes.map((route) => new RegExp(`^/${route.replace(/\[[^\]]+\]/g, "[^/]+")}/*$`));
  for (const file of sourceFiles) {
    const tree = ts.createSourceFile(file, readFileSync(path.join(root, file), "utf8"), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    function visit(node) {
      if (ts.isStringLiteral(node) && node.text.startsWith("/") && !node.text.startsWith("//")) {
        const parent = node.parent;
        const href = (ts.isJsxAttribute(parent) && parent.name.text === "href") || (ts.isPropertyAssignment(parent) && parent.name.getText(tree) === "href");
        if (href) assert.ok(patterns.some((pattern) => pattern.test(node.text.split(/[?#]/)[0] || "/")), `${file}: ${node.text}`);
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
  }
});

test("public image references resolve with their exact production filename", () => {
  for (const file of sourceFiles) {
    const text = readFileSync(path.join(root, file), "utf8");
    const references = text.matchAll(/["'](\/(?:home|Contact|collections|common)\/[^"'?#]+\.(?:png|jpe?g|webp|svg))["']/g);
    for (const match of references) assert.ok(existsSync(path.join(root, "public", match[1])), `${file}: ${match[1]}`);
  }
});

test("policy pages render valid section links and the authorised public contact", () => {
  const PolicyPage = source("components/legal/policy-page.tsx", {
    "next/link": ({ href, children, className, ...props }) => h("a", { href, className, "aria-current": props["aria-current"] }, children),
    "@/components/common/footer": () => h("footer"), "@/lib/policies": policies, "@/lib/store-info": store,
  }).default;
  for (const policy of policies.storePolicies) {
    assert.ok(existsSync(path.join(root, "app/(normal)", policy.path, "page.tsx")));
    const dom = new JSDOM(renderToString(h(PolicyPage, { policy })));
    const document = dom.window.document;
    assert.equal(document.querySelector("h1").textContent, policy.title);
    for (const anchor of document.querySelectorAll('nav[aria-label="Policy contents"] a')) assert.ok(document.querySelector(anchor.getAttribute("href")));
    assert.ok(document.querySelector(`a[href="mailto:${store.storeInfo.email}"]`));
    assert.ok(document.querySelector(`a[href="${store.storeInfo.phoneHref}"]`));
    assert.equal(new Set(policy.sections.map((section) => section.id)).size, policy.sections.length);
    dom.window.close();
  }
});
