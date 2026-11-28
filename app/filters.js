// Filtering, sorting and the "is it really a deal" verdict for the finder.
// Pure functions over the deal list: no network, no DOM, easy to reason
// about. main.js wires them to the page controls.

export const SIGNALS = {
  "new-low": { label: "REAL DEAL · New low", rank: 0 },
  strong: { label: "Strong price", rank: 1 },
  good: { label: "Good, not historic", rank: 2 },
};

/** Discount percent, rounded, from the two prices. Never invents a price. */
export function discountPercent(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

/** Dollars saved, rounded to cents. */
export function dollarsSaved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function signalLabel(deal) {
  return (SIGNALS[deal.signal] || SIGNALS.good).label;
}

export function signalRank(deal) {
  return (SIGNALS[deal.signal] || SIGNALS.good).rank;
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

/**
 * Apply the shopper's filters. `filters` carries: query, category ("All"
 * for any), store ("All" for any), minDiscount (0 for any) and
 * onlyReal (true keeps only new-low verdicts).
 */
export function filterDeals(deals, filters) {
  const q = (filters.query || "").trim().toLowerCase();
  return deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (filters.category && filters.category !== "All" && d.category !== filters.category) return false;
    if (filters.store && filters.store !== "All" && d.store !== filters.store) return false;
    if (filters.minDiscount && discountPercent(d) < filters.minDiscount) return false;
    if (filters.onlyReal && d.signal !== "new-low") return false;
    return true;
  });
}

const SORTERS = {
  "best-verdict": (a, b) =>
    signalRank(a) - signalRank(b) || discountPercent(b) - discountPercent(a),
  "biggest-saving": (a, b) => dollarsSaved(b) - dollarsSaved(a),
  "biggest-percent": (a, b) => discountPercent(b) - discountPercent(a),
  "lowest-price": (a, b) => a.price - b.price,
  "highest-price": (a, b) => b.price - a.price,
  "a-to-z": (a, b) => a.title.localeCompare(b.title),
};

export function sortDeals(deals, sortKey) {
  const sorter = SORTERS[sortKey] || SORTERS["best-verdict"];
  return [...deals].sort(sorter);
}

/** Deals for the same product family at another store, from alsoAt text. */
export function compareLines(deal) {
  if (!deal.alsoAt) return [];
  return deal.alsoAt.split("·").map((s) => s.trim()).filter(Boolean);
}
