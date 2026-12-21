import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

function loadPaths(href) {
  const location = new URL(href);
  const context = {
    URL,
    URLSearchParams,
    location,
    fetch: async () => ({ ok: false }),
    console,
  };
  context.globalThis = context;
  vm.runInNewContext(readFileSync(new URL("../site/paths.js", import.meta.url), "utf8"), context);
  return context.NadlanPaths;
}

test("site URLs stay under the GitHub Pages project path and at root", () => {
  const pages = loadPaths("https://shimonshouei.github.io/nadlan-analysis/");
  assert.equal(pages.siteUrl("config.json"), "https://shimonshouei.github.io/nadlan-analysis/config.json");
  assert.equal(
    pages.siteUrl("search.js"),
    "https://shimonshouei.github.io/nadlan-analysis/search.js",
  );

  const pagesNoSlash = loadPaths("https://shimonshouei.github.io/nadlan-analysis");
  assert.equal(pagesNoSlash.siteUrl("config.json"), "https://shimonshouei.github.io/nadlan-analysis/config.json");

  const pagesIndex = loadPaths("https://shimonshouei.github.io/nadlan-analysis/index.html");
  assert.equal(pagesIndex.siteUrl("config.json"), "https://shimonshouei.github.io/nadlan-analysis/config.json");

  const root = loadPaths("http://localhost:8000/");
  assert.equal(root.siteUrl("config.json"), "http://localhost:8000/config.json");
});

test("data URLs use the remote base, trim slashes, and fall back to data/", () => {
  const paths = loadPaths("https://shimonshouei.github.io/nadlan-analysis/");
  const remote = "https://pub-a6f90226f38545be92a624e52eb7acce.r2.dev";

  assert.equal(paths.resolveDataBase({}), "data");
  assert.equal(paths.resolveDataBase({ data_base_url: "" }), "data");
  assert.equal(paths.resolveDataBase({ data_base_url: remote + "/" }), remote);
  assert.equal(paths.resolveDataBase({ data_base_url: remote }, { search: "?local_data=1" }), "data");

  paths.setDataBase(remote + "/");
  assert.equal(paths.dataUrl("meta.json"), remote + "/meta.json");
  assert.equal(paths.dataUrl("/grid.geojson"), remote + "/grid.geojson");
  assert.equal(paths.dataUrl("deals/30001.json"), remote + "/deals/30001.json");
  assert.equal(paths.dataUrl("cells/12_34.json"), remote + "/cells/12_34.json");
  assert.equal(paths.dataUrl("stats/12_34.json"), remote + "/stats/12_34.json");
  assert.equal(paths.dataUrl("street_index.json"), remote + "/street_index.json");
  assert.equal(paths.dataUrl("streets/abc.json"), remote + "/streets/abc.json");

  paths.setDataBase("data");
  assert.equal(
    paths.dataUrl("meta.json"),
    "https://shimonshouei.github.io/nadlan-analysis/data/meta.json",
  );
  assert.equal(
    loadPaths("http://localhost:8000/").dataUrl("settlements.json"),
    "http://localhost:8000/data/settlements.json",
  );
});
