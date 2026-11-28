// HTML for the deal list and the deal detail page. Every value that came
// from the data file is escaped before it reaches the page, and every
// price shown is computed from the deal's own two prices.

import { discountPercent, dollarsSaved, signalLabel, compareLines } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");

function checkedLine(deal) {
  const when = new Date(deal.checked).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC",
  });
  return `Checked ${when} UTC · ${escape(deal.source)}`;
}

export function dealCard(deal) {
  const pct = discountPercent(deal);
  return `<article class="card">
  <p class="signal signal-${escape(deal.signal)}">${escape(signalLabel(deal))}</p>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="meta">${escape(deal.store)} · ${escape(deal.category)}</p>
  <p class="price">${usd(deal.price)} <s>${usd(deal.was)}</s> <b>${pct}% off</b></p>
  <p class="save">Save ${usd(dollarsSaved(deal))}</p>
  <p class="checked">${checkedLine(deal)}</p>
  <p><a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} ↗</a></p>
</article>`;
}

export function listPage(deals, filters, counts) {
  const cards = deals.map(dealCard).join("\n") || '<p class="empty">No deals match those filters. Clear the search or lower the discount filter.</p>';
  return `<h1>Black Friday &amp; Cyber Monday deals</h1>
<p class="lede">${counts.total} real deals checked 28 Nov 2026, sorted with the truest bargains first. Prices move fast — always confirm the live price at the store.</p>
<form id="controls" aria-label="Search and filter deals">
  <label>Search <input id="q" type="search" value="${escape(filters.query || "")}" placeholder="Try “AirPods”, “OLED”, “vacuum”…"></label>
  <label>Category <select id="category">${filters.categoryOptions}</select></label>
  <label>Store <select id="store">${filters.storeOptions}</select></label>
  <label>Min. discount <select id="mindisc">${filters.discountOptions}</select></label>
  <label>Sort <select id="sort">${filters.sortOptions}</select></label>
  <label class="check"><input id="onlyreal" type="checkbox"${filters.onlyReal ? " checked" : ""}> Only new lows</label>
  <button type="submit">Apply</button>
</form>
<p class="count" aria-live="polite">Showing <b>${deals.length}</b> of ${counts.total} deals${counts.activeFilter ? " · " + escape(counts.activeFilter) : ""}</p>
<div class="grid">${cards}</div>
<p class="method">How the verdict works: <b>REAL DEAL · New low</b> means a roundup reports a record-low price. <b>Strong price</b> is a large cut on a current model. <b>Good, not historic</b> is a real cut at a price seen before. Each deal page shows the evidence.</p>`;
}

export function dealPage(deal) {
  const pct = discountPercent(deal);
  const also = compareLines(deal);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="signal signal-${escape(deal.signal)}">${escape(signalLabel(deal))}</p>
  <h1>${escape(deal.title)}</h1>
  <p class="meta">${escape(deal.store)} · ${escape(deal.category)}</p>
  <p class="price big">${usd(deal.price)} <s>${usd(deal.was)}</s> <b>${pct}% off</b></p>
  <p class="save">You save ${usd(dollarsSaved(deal))} against the usual price of ${usd(deal.was)}.</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(deal.evidence)}</p>
  ${also.length ? `<h2>Same product, other stores</h2><ul>${also.map((l) => `<li>${escape(l)}</li>`).join("")}</ul><p>Compare before you buy — the cheapest listing is not always the one with the best return terms.</p>` : ""}
  <h2>Checked</h2>
  <p>${checkedLine(deal)}. Prices were read from the deals roundup named above, which names the store. The store's live price is the final word.</p>
  <p><a class="store-link big-link" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)} ↗</a></p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
