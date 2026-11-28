// Page wiring: hash routing, control state, and rendering. The site is
// fully static: all deals ship in deals.js, all filtering happens here
// in the browser, and nothing is fetched from the network.

import { DEALS } from "./deals.js";
import { filterDeals, sortDeals, categoriesOf, storesOf, discountPercent } from "./filters.js";
import { listPage, dealPage, missingPage } from "./views.js";

const root = document.getElementById("app");

const SORTS = [
  ["best-verdict", "Best verdict first"],
  ["biggest-saving", "Biggest $ saving"],
  ["biggest-percent", "Biggest % off"],
  ["lowest-price", "Lowest price"],
  ["highest-price", "Highest price"],
  ["a-to-z", "Name A–Z"],
];

const DISCOUNTS = [
  [0, "Any discount"],
  [20, "20% off or more"],
  [30, "30% off or more"],
  [40, "40% off or more"],
  [50, "50% off or more"],
];

function options(list, current) {
  return list.map(([v, label]) => `<option value="${v}"${String(v) === String(current) ? " selected" : ""}>${label}</option>`).join("");
}

function stateFromForm() {
  const q = document.getElementById("q");
  if (!q) return { query: "", category: "All", store: "All", minDiscount: 0, sort: "best-verdict", onlyReal: false };
  return {
    query: q.value,
    category: document.getElementById("category").value,
    store: document.getElementById("store").value,
    minDiscount: Number(document.getElementById("mindisc").value),
    sort: document.getElementById("sort").value,
    onlyReal: document.getElementById("onlyreal").checked,
  };
}

let state = { query: "", category: "All", store: "All", minDiscount: 0, sort: "best-verdict", onlyReal: false };

function renderList() {
  const filtered = filterDeals(DEALS, state);
  const shown = sortDeals(filtered, state.sort);
  const active = [];
  if (state.query.trim()) active.push(`search “${state.query.trim()}”`);
  if (state.category !== "All") active.push(state.category);
  if (state.store !== "All") active.push(state.store);
  if (state.minDiscount) active.push(`${state.minDiscount}%+ off`);
  if (state.onlyReal) active.push("new lows only");
  root.innerHTML = listPage(shown, {
    ...state,
    categoryOptions: options([["All", "All categories"], ...categoriesOf(DEALS).map((c) => [c, c])], state.category),
    storeOptions: options([["All", "All stores"], ...storesOf(DEALS).map((s) => [s, s])], state.store),
    discountOptions: options(DISCOUNTS, state.minDiscount),
    sortOptions: options(SORTS, state.sort),
  }, { total: DEALS.length, activeFilter: active.join(" · ") });
  const form = document.getElementById("controls");
  form.addEventListener("submit", (e) => { e.preventDefault(); state = stateFromForm(); renderList(); });
  for (const id of ["category", "store", "mindisc", "sort", "onlyreal"]) {
    document.getElementById(id).addEventListener("change", () => { state = stateFromForm(); renderList(); });
  }
  document.getElementById("q").addEventListener("input", (e) => {
    state = stateFromForm();
    const filteredNow = sortDeals(filterDeals(DEALS, state), state.sort);
    const grid = document.querySelector(".grid");
    const count = document.querySelector(".count");
    if (grid && count) {
      // Re-render cheaply on each keystroke while keeping focus in the box.
      const pos = e.target.selectionStart;
      renderList();
      const box = document.getElementById("q");
      box.focus();
      box.setSelectionRange(pos, pos);
      void filteredNow;
    }
  });
}

function renderRoute() {
  const hash = location.hash || "#/";
  const [path, query] = hash.split("?");
  if (query) {
    // Deep links may carry the list filters, e.g. #/?q=airpods&category=Audio
    const params = new URLSearchParams(query);
    state = {
      query: params.get("q") || "",
      category: params.get("category") || "All",
      store: params.get("store") || "All",
      minDiscount: Number(params.get("mindisc") || 0),
      sort: params.get("sort") || "best-verdict",
      onlyReal: params.get("onlyreal") === "1",
    };
  }
  const match = path.match(/^#\/deal\/([^/?#]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    root.innerHTML = deal ? dealPage(deal) : missingPage();
    document.title = deal ? `${deal.title} — ${discountPercent(deal)}% off at ${deal.store}` : "Deal not found";
    window.scrollTo(0, 0);
    return;
  }
  document.title = "Bargain Beacon — Real Black Friday & Cyber Monday deals, checked";
  renderList();
}

window.addEventListener("hashchange", renderRoute);
renderRoute();
