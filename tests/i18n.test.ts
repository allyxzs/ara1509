
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { PAGINA } from "../src/pagina.ts";
import { handle, health } from "../src/main.ts";

function i18n(): Record<string, Record<string, string>> {
  const m = PAGINA.match(/\/\*I18N\*\/([\s\S]*?)\/\*\\\/I18N\*\//);
  assert.ok(m, "i18n dictionary embedded");
  return JSON.parse(m[1]);
}

test("three languages with identical key sets", () => {
  const d = i18n();
  assert.deepEqual(Object.keys(d).sort(), ["en", "es", "pt"]);
  const en = Object.keys(d.en).sort();
  assert.deepEqual(Object.keys(d.pt).sort(), en);
  assert.deepEqual(Object.keys(d.es).sort(), en);
  assert.ok(en.length >= 20);
});

test("selector, saved preference, english default, disclaimer", () => {
  for (const l of ["en", "pt", "es"]) assert.ok(PAGINA.includes(`data-lang="${l}"`));
  assert.ok(PAGINA.includes("localStorage"));
  assert.ok(PAGINA.includes('||"en"'));
  const d = i18n();
  assert.match(d.en.disclaimer, /not legal advice/);
  assert.match(d.pt.disclaimer, /não substitui advogado/);
  assert.match(d.es.disclaimer, /no sustituye a un abogado/);
});

test("three READMEs exist, link each other and carry the disclaimer", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) assert.ok(existsSync(f), f);
  const en = readFileSync("README.md", "utf-8");
  assert.ok(en.includes("README.pt-BR.md") && en.includes("README.es.md"));
  assert.ok(en.includes("assets/demo.gif"));
  assert.match(en, /not legal advice/);
  assert.match(readFileSync("README.pt-BR.md", "utf-8"), /não substitui advogado/);
  assert.match(readFileSync("README.es.md", "utf-8"), /no sustituye a un abogado/);
});

test("health and demo endpoints", () => {
  assert.deepEqual(health(), { ok: true, agente: "ara1509", porta: 15090 });
  const r = handle("GET", "/api/demo", "");
  assert.equal(r.status, 200);
  assert.ok(JSON.parse(r.body));
  assert.equal(handle("GET", "/nope", "").status, 404);
});
