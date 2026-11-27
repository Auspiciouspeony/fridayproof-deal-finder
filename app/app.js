// FridayProof — render, search, filter, sort and the deal detail view.
// All state lives in one object; every control re-renders the same list.

import { CATEGORIES, CHECKED_DAY, COMPARE, DEALS, STORES } from "./data.js";

const VERDICT_LABEL = {
  real: "REAL DEAL",
  strong: "STRONG DEAL",
  routine: "ROUTINE SALE",
};

const VERDICT_BLURB = {
  real: "A new low, or the lowest price seen — buy it now.",
  strong: "A genuinely good cut on the usual price.",
  routine: "A small cut. Fine if you need it today, not a bargain to chase.",
};

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  realOnly: false,
  sort: "discount",
};

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const emptyBox = document.getElementById("empty-state");
const dialog = document.getElementById("deal-dialog");

export function formatMoney(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saveAmount(deal) {
  return deal.usual - deal.sale;
}

function verdictClass(deal) {
  return "verdict-" + deal.verdict;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const el = document.createElement("article");
  el.className = "card";
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", deal.name + ", " + formatMoney(deal.sale) + " at " + deal.store);
  el.dataset.id = deal.id;
  el.innerHTML =
    '<span class="badge ' + verdictClass(deal) + '">' + VERDICT_LABEL[deal.verdict] + "</span>" +
    '<span class="card-cat">' + deal.category + " · " + deal.store + "</span>" +
    "<h3>" + deal.name + "</h3>" +
    '<p class="prices"><span class="sale">' + formatMoney(deal.sale) + "</span>" +
    '<span class="usual">' + formatMoney(deal.usual) + "</span>" +
    '<span class="pct">-' + pct + "%</span></p>" +
    '<p class="save">You save ' + formatMoney(saveAmount(deal)) + "</p>" +
    '<p class="evidence">' + deal.evidence + "</p>" +
    '<p class="checked">Checked ' + deal.checked + " · " + deal.source + "</p>" +
    '<a class="store-link" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + " →</a>";
  el.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    openDeal(deal);
  });
  el.addEventListener("keydown", (event) => {
    if (event.key === "Enter") openDeal(deal);
  });
  return el;
}

export function applyFilters(list, s) {
  const q = s.query.trim().toLowerCase();
  return list.filter((deal) => {
    if (q && !deal.name.toLowerCase().includes(q) && !deal.store.toLowerCase().includes(q)) return false;
    if (s.category !== "All" && deal.category !== s.category) return false;
    if (s.store !== "All" && deal.store !== s.store) return false;
    if (discountPct(deal) < s.minDiscount) return false;
    if (s.realOnly && deal.verdict !== "real") return false;
    return true;
  });
}

export function sortDeals(list, mode) {
  const copy = [...list];
  if (mode === "discount") copy.sort((a, b) => discountPct(b) - discountPct(a) || saveAmount(b) - saveAmount(a));
  else if (mode === "saving") copy.sort((a, b) => saveAmount(b) - saveAmount(a));
  else if (mode === "price") copy.sort((a, b) => a.sale - b.sale);
  else if (mode === "verdict") {
    const rank = { real: 0, strong: 1, routine: 2 };
    copy.sort((a, b) => rank[a.verdict] - rank[b.verdict] || discountPct(b) - discountPct(a));
  }
  return copy;
}

function renderStats() {
  const real = DEALS.filter((d) => d.verdict === "real").length;
  const best = sortDeals(DEALS, "discount")[0];
  const avg = Math.round(DEALS.reduce((sum, d) => sum + discountPct(d), 0) / DEALS.length);
  document.getElementById("stat-deals").textContent = String(DEALS.length);
  document.getElementById("stat-real").textContent = String(real);
  document.getElementById("stat-avg").textContent = avg + "%";
  document.getElementById("stat-best").textContent = "-" + discountPct(best) + "%";
  document.getElementById("checked-line").textContent =
    "All " + DEALS.length + " prices checked " + CHECKED_DAY + " at the store or in a deals roundup naming the store.";
}

function renderCompare() {
  const wrap = document.getElementById("compare-list");
  for (const item of COMPARE) {
    const block = document.createElement("div");
    block.className = "compare-item";
    let rows = "";
    for (const row of item.rows) {
      const pct = Math.round((1 - row.sale / row.usual) * 100);
      rows +=
        '<div class="compare-row"><span>' + row.store + "</span><span>" + formatMoney(row.sale) +
        ' <s>' + formatMoney(row.usual) + "</s> <b>-" + pct + "%</b></span></div>";
    }
    block.innerHTML = "<h3>" + item.name + "</h3>" + rows + '<p class="compare-note">' + item.note + "</p>";
    wrap.appendChild(block);
  }
}

export function render() {
  const filtered = sortDeals(applyFilters(DEALS, state), state.sort);
  grid.replaceChildren(...filtered.map(dealCard));
  countLine.textContent =
    filtered.length + " of " + DEALS.length + " deals" +
    (state.category !== "All" ? " in " + state.category : "") +
    (state.store !== "All" ? " at " + state.store : "");
  emptyBox.hidden = filtered.length !== 0;
}

export function openDeal(deal) {
  const pct = discountPct(deal);
  document.getElementById("dialog-title").textContent = deal.name;
  document.getElementById("dialog-body").innerHTML =
    '<p><span class="badge ' + verdictClass(deal) + '">' + VERDICT_LABEL[deal.verdict] + "</span></p>" +
    "<p>" + VERDICT_BLURB[deal.verdict] + "</p>" +
    '<dl class="detail-list">' +
    "<dt>Store</dt><dd>" + deal.store + "</dd>" +
    "<dt>Sale price</dt><dd>" + formatMoney(deal.sale) + "</dd>" +
    "<dt>Usual price</dt><dd>" + formatMoney(deal.usual) + "</dd>" +
    "<dt>Discount</dt><dd>-" + pct + "% — you save " + formatMoney(saveAmount(deal)) + "</dd>" +
    "<dt>Checked</dt><dd>" + deal.checked + "</dd>" +
    "<dt>Price read at</dt><dd>" + deal.source + "</dd>" +
    "</dl>" +
    '<p class="evidence">' + deal.evidence + "</p>" +
    '<a class="store-link big" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + " →</a>";
  dialog.showModal();
}

function buildControls() {
  const catWrap = document.getElementById("category-chips");
  const allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = "chip active";
  allChip.textContent = "All";
  allChip.addEventListener("click", () => {
    state.category = "All";
    catWrap.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    allChip.classList.add("active");
    render();
  });
  catWrap.appendChild(allChip);
  for (const cat of CATEGORIES) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = cat;
    chip.addEventListener("click", () => {
      state.category = cat;
      catWrap.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      render();
    });
    catWrap.appendChild(chip);
  }

  const storeSel = document.getElementById("store-filter");
  for (const store of STORES) {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    storeSel.appendChild(opt);
  }
  storeSel.addEventListener("change", () => {
    state.store = storeSel.value;
    render();
  });

  document.getElementById("discount-filter").addEventListener("change", (event) => {
    state.minDiscount = Number(event.target.value);
    render();
  });
  document.getElementById("sort-select").addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
  });
  document.getElementById("search-input").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });
  document.getElementById("real-only").addEventListener("change", (event) => {
    state.realOnly = event.target.checked;
    render();
  });
  document.getElementById("reset-filters").addEventListener("click", () => {
    state.query = "";
    state.category = "All";
    state.store = "All";
    state.minDiscount = 0;
    state.realOnly = false;
    state.sort = "discount";
    document.getElementById("search-input").value = "";
    document.getElementById("store-filter").value = "All";
    document.getElementById("discount-filter").value = "0";
    document.getElementById("sort-select").value = "discount";
    document.getElementById("real-only").checked = false;
    catWrap.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.textContent === "All"));
    render();
  });
  document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

buildControls();
renderStats();
renderCompare();
render();
