// Resolve site files and dataset URLs for local preview, root hosting, and the
// GitHub Pages project path `/nadlan-analysis/`. Dataset files live under
// `data/` next to the page unless `config.json` sets `data_base_url`.
(function (global) {
  function pageDirectory(href) {
    const u = new URL(href || global.location.href);
    const path = u.pathname || "/";
    if (!path.endsWith("/")) {
      const last = path.slice(path.lastIndexOf("/") + 1);
      u.pathname = last.includes(".") ? path.slice(0, path.lastIndexOf("/") + 1) : path + "/";
    }
    u.search = "";
    u.hash = "";
    return u;
  }

  function siteUrl(rel, href) {
    return new URL(String(rel).replace(/^\/+/, ""), pageDirectory(href)).href;
  }

  function resolveDataBase(cfg, opts) {
    const search = opts && opts.search != null
      ? opts.search
      : (global.location ? global.location.search : "");
    const params = new URLSearchParams(String(search).replace(/^\?/, ""));
    if (params.get("local_data") === "1") return "data";
    const raw = cfg && typeof cfg.data_base_url === "string" ? cfg.data_base_url.trim() : "";
    if (!raw) return "data";
    return raw.replace(/\/+$/, "");
  }

  let dataBase = "data";

  function dataUrl(rel, href) {
    const path = String(rel).replace(/^\/+/, "");
    const base = String(dataBase || "data").replace(/\/+$/, "");
    if (/^https?:\/\//i.test(base)) return base + "/" + path;
    return siteUrl(base + "/" + path, href);
  }

  async function loadConfig() {
    try {
      const res = await fetch(siteUrl("config.json"), { cache: "no-store" });
      if (!res.ok) return {};
      const cfg = await res.json();
      return cfg && typeof cfg === "object" ? cfg : {};
    } catch {
      return {};
    }
  }

  const ready = loadConfig().then(cfg => {
    dataBase = resolveDataBase(cfg);
    global.NadlanConfig = cfg;
    return cfg;
  });

  global.NadlanPaths = {
    pageDirectory,
    siteUrl,
    resolveDataBase,
    dataUrl,
    loadConfig,
    ready,
    getDataBase: () => dataBase,
    setDataBase: value => { dataBase = value || "data"; },
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
