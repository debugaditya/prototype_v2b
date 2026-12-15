/* Impact Matrix prototype v2-B "Map + Workspaces". No build step, no libraries.
   Public workspace: the network map is home; every need or offer plays as a story, one card per step.
   Team workspace: private to the organization; replaces the internal matrix with channels,
   a pinned branch board, and action cards that do the work inside the conversation. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const usd = (n) => "$" + Number(n).toLocaleString("en-US");
  const P = {
    listv: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    bot: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12zM8.5 12h.01M12 12h.01M15.5 12h.01",
    map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
    spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6",
    plus: "M12 5v14M5 12h14",
    box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    team: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 000-6M21 20a6 6 0 00-4-5.6",
    bell: "M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4",
    cart: "M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01",
    x: "M6 6l12 12M18 6L6 18",
    left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6",
    truck: "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z",
    check: "M5 12l5 5L20 7",
    down: "M6 9l6 6 6-6",
  };
  const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;

  /* ---------- Data (fictional, US) ---------- */
  const CITY = {
    Houston: [-95.37, 29.76], "New Orleans": [-90.07, 29.95], "Lake Charles": [-93.22, 30.23], "Corpus Christi": [-97.4, 27.8], "Baton Rouge": [-91.15, 30.45],
    Dallas: [-96.8, 32.78], "San Antonio": [-98.49, 29.42], Austin: [-97.74, 30.27], Shreveport: [-93.75, 32.52], Memphis: [-90.05, 35.15],
    "Little Rock": [-92.29, 34.75], Mobile: [-88.04, 30.69], Jackson: [-90.18, 32.3], Beaumont: [-94.1, 30.08],
  };
  const ORG = { name: "Gulf Coast Relief Network", user: "Maria Delgado", initials: "MD" };
  const NEED = ["Posted", "Matches", "Shipment", "On the way", "Received", "Receipt"];
  const OFFER = ["Posted", "Requests", "Shipment", "On the way", "Delivered", "Receipt"];
  const S = {
    seq: 2050,
    threads: [
      { id: "N-2042", kind: "need", title: "Oral rehydration salts", qty: 4000, unit: "packets", place: "Houston", by: "Dec 22", gik: false, stage: 1, posted: "Dec 14",
        matches: [
          { id: "a", org: "Bayou Health Collective", city: "New Orleans", qty: 3500, mi: 350, ready: "Dec 17", gik: true, price: 0, score: 92, why: ["Covers 88% of what you asked for", "Expires Aug 2027", "Delivered to Houston twice this year"] },
          { id: "b", org: "Gulf Medical Supply", city: "Houston", qty: 4000, mi: 6, ready: "Today", gik: false, price: 720, score: 86, why: ["Same city, full quantity", "Paid: $0.18 a packet"] },
          { id: "c", org: "Delta Relief Hub", city: "Memphis", qty: 2000, mi: 570, ready: "Dec 19", gik: true, price: 0, score: 71, why: ["Covers half", "Truck already heading to Houston"] },
        ] },
      { id: "O-2047", kind: "offer", title: "Long-grain rice", qty: 4000, unit: "lb", place: "Houston", by: "Dec 30", gik: true, stage: 1, posted: "Dec 13", fromStock: "Long-grain rice",
        requests: [
          { id: "r1", org: "Third Ward Community Kitchen", city: "Houston", qty: 2400, mi: 6, note: "Serves 400 meals a day through Jan 5" },
          { id: "r2", org: "Pasadena Night Shelter", city: "Houston", qty: 1600, mi: 14, note: "Winter shelter, 160 beds" },
        ] },
      { id: "N-2039", kind: "need", title: "Wool blankets", qty: 1200, unit: "blankets", place: "Lake Charles", by: "Dec 20", gik: false, stage: 3, posted: "Dec 9",
        match: { org: "Ozark Mutual Aid", city: "Little Rock", qty: 1200, mi: 300 }, ship: { mode: "Lone Star Freight", ref: "SH-7781", eta: "Dec 17", prog: 0.6 } },
      { id: "N-2036", kind: "need", title: "Water purification tablets", qty: 20000, unit: "tablets", place: "Houston", by: "Dec 16", gik: false, stage: 4, posted: "Dec 6",
        match: { org: "ClearFlow Water Co.", city: "Dallas", qty: 20000, mi: 240, price: 1200 }, ship: { mode: "Gulf Cargo", ref: "SH-7790", eta: "Dec 15", prog: 1, arrived: "Today 9:40 AM" } },
      { id: "N-2031", kind: "need", title: "School kits", qty: 300, unit: "kits", place: "Corpus Christi", by: "Dec 10", gik: true, stage: 5, posted: "Dec 1",
        match: { org: "Coastal Bend Schools Fund", city: "Corpus Christi", qty: 300, mi: 4 }, ship: { mode: "Giver delivers", ref: "SH-7744", prog: 1, arrived: "Dec 9" }, recv: { qty: 300, cond: "Good" }, receipt: { signed: false, sent: "Dec 10" } },
      { id: "O-2044", kind: "offer", title: "Tarps 12 × 18 ft", qty: 150, unit: "tarps", place: "Houston", by: "Jan 15", gik: false, stage: 1, posted: "Dec 12", requests: [] },
    ],
    others: [
      { id: "P-311", kind: "offer", title: "Acetaminophen 500 mg", qty: 1200, unit: "bottles", city: "New Orleans", org: "Bayou Health Collective", gik: true },
      { id: "P-309", kind: "offer", title: "Tarps 12 × 18 ft", qty: 400, unit: "tarps", city: "Shreveport", org: "Red River Relief", gik: false },
      { id: "P-298", kind: "offer", title: "Canned beans", qty: 900, unit: "cans", city: "San Antonio", org: "Hill Country Food Bank", gik: true },
      { id: "P-305", kind: "need", title: "Infant formula", qty: 600, unit: "cans", city: "Mobile", org: "Mobile Bay Family Care", gik: false },
      { id: "P-302", kind: "need", title: "Solar lanterns", qty: 250, unit: "lanterns", city: "Baton Rouge", org: "Capital Area Flood Desk", gik: true },
      { id: "P-300", kind: "need", title: "Bar soap", qty: 1000, unit: "bars", city: "Beaumont", org: "Beaumont Women's Alliance", gik: true },
    ],
    warehouses: [{ name: "Houston central warehouse", city: "Houston" }, { name: "New Orleans depot", city: "New Orleans" }],
    stock: [
      { item: "Oral rehydration salts", unit: "packets", bin: "A1", on: 600, res: 0, reorder: 2000 },
      { item: "Long-grain rice", unit: "lb", bin: "B2", on: 4800, res: 4000, reorder: 1000 },
      { item: "Wool blankets", unit: "blankets", bin: "C1", on: 40, res: 0, reorder: 200 },
      { item: "Bar soap", unit: "bars", bin: "A3", on: 3200, res: 0, reorder: 800 },
      { item: "Menstrual pads", unit: "packs", bin: "A4", on: 1800, res: 0, reorder: 600 },
      { item: "Tarps 12 × 18 ft", unit: "tarps", bin: "C3", on: 150, res: 150, reorder: 50 },
    ],
    incoming: [
      { ref: "SH-7790", item: "Water purification tablets", unit: "tablets", qty: 20000, from: "ClearFlow Water Co.", status: "At the dock", thread: "N-2036" },
      { ref: "SH-7781", item: "Wool blankets", unit: "blankets", qty: 1200, from: "Ozark Mutual Aid", status: "On the way", eta: "Dec 17", thread: "N-2039" },
    ],
    outgoing: [{ ref: "OUT-549", item: "Bar soap", unit: "bars", qty: 500, to: "Pasadena Night Shelter", status: "To pack" }],
    bins: ["A1", "A2", "A3", "A4", "B1", "B2", "C1", "C2", "C3"],
    products: [
      { id: "L-1", item: "Oral rehydration salts", sup: "Gulf Medical Supply", city: "Houston", price: 0.18, per: "packet", moq: 1000, lead: "1 day" },
      { id: "L-2", item: "Wool blankets", sup: "Ozark Textile Co.", city: "Little Rock", price: 14, per: "blanket", moq: 100, lead: "5 days" },
      { id: "L-3", item: "Water purification tablets", sup: "ClearFlow Water Co.", city: "Dallas", price: 0.06, per: "tablet", moq: 5000, lead: "3 days" },
      { id: "L-4", item: "Solar lanterns", sup: "Lumen Solar", city: "Austin", price: 22, per: "lantern", moq: 50, lead: "7 days" },
      { id: "L-5", item: "Family tents, 4-person", sup: "Shelterline", city: "Dallas", price: 189, per: "tent", moq: 20, lead: "10 days" },
      { id: "L-6", item: "Rice, 25 lb bags", sup: "Brazos Grain Co.", city: "Houston", price: 16, per: "bag", moq: 40, lead: "2 days" },
    ],
    basket: {},
    quotes: [],
    inbox: [
      { id: 1, unread: true, text: "3 matches for oral rehydration salts", sub: "Best: Bayou Health Collective, 3,500 packets, free", when: "12 min ago", acts: [["acceptBest", "Accept best match", "N-2042"], ["open", "See all three", "N-2042"]] },
      { id: 2, unread: true, text: "Third Ward Community Kitchen asked for 2,400 lb of your rice", sub: "Serves 400 meals a day through Jan 5", when: "1 hr ago", acts: [["approveReq", "Approve", "O-2047:r1"], ["open", "Open", "O-2047"]] },
      { id: 3, unread: true, text: "Water purification tablets are at the Houston dock", sub: "SH-7790 from ClearFlow Water Co.", when: "Today 9:40 AM", acts: [["receiveNow", "Receive now", "SH-7790"]] },
      { id: 4, unread: false, text: "Coastal Bend Schools Fund has not signed the tax receipt for school kits", sub: "Sent Dec 10", when: "Yesterday", acts: [["remind", "Send reminder", "N-2031"]] },
      { id: 5, unread: false, text: "New Orleans branch has 5 days of ORS left", sub: "Posted in Team · #new-orleans", when: "2 days ago", acts: [["goTeam", "Open in Team", "new-orleans"]] },
      { id: 6, unread: false, text: "Your plan renews on Jan 3, 2027", sub: "Covers Impact Matrix and Impact Volunteer", when: "3 days ago", acts: [["goAccount", "View plan", ""]] },
    ],
    deck: null, deckI: 0, deckHist: [],
    branches: ["Houston", "New Orleans", "Lake Charles", "Baton Rouge", "Corpus Christi"],
    metrics: {
      cover: { label: "Stock cover", unit: " days", now: [18, 5, 22, 9, 30], hist: [[24, 22, 20, 21, 19, 18], [14, 12, 10, 8, 7, 5], [15, 17, 19, 20, 21, 22], [12, 11, 10, 10, 9, 9], [25, 26, 28, 27, 29, 30]], bad: (v) => v < 7 },
      fulfil: { label: "Needs met", unit: "%", now: [82, 64, 77, 58, 91], hist: [[70, 74, 79, 76, 80, 82], [71, 69, 66, 63, 66, 64], [60, 65, 69, 72, 75, 77], [66, 61, 57, 55, 60, 58], [80, 84, 86, 88, 90, 91]], bad: (v) => v < 65 },
      open: { label: "Open needs", unit: "", now: [6, 9, 4, 7, 2], hist: [[9, 8, 8, 7, 7, 6], [5, 6, 7, 8, 8, 9], [7, 6, 6, 5, 4, 4], [4, 5, 6, 6, 7, 7], [4, 3, 3, 2, 2, 2]], bad: (v) => v > 8 },
      served: { label: "People served", unit: "", now: [4120, 2380, 3050, 1460, 1990], hist: [[3100, 3300, 3600, 3800, 3950, 4120], [1900, 2050, 2200, 2300, 2350, 2380], [2400, 2550, 2700, 2850, 2960, 3050], [1100, 1200, 1300, 1350, 1420, 1460], [1500, 1600, 1700, 1820, 1900, 1990]], bad: () => false },
    },
    channels: {
      "all-branches": { label: "all-branches", unread: 0, msgs: [
        { who: "Luis Ortega", text: "Lake Charles blankets are on the truck, due Dec 17." },
        { who: "Grace Nguyen", text: "Reminder: counts for Houston central are due Friday." },
      ] },
      "new-orleans": { label: "new-orleans", unread: 2, msgs: [
        { who: "DeShawn Carter", text: "ORS here runs out in about 5 days at the current rate." },
        { who: "DeShawn Carter", text: "Can Houston send some?", card: { type: "transfer", item: "Oral rehydration salts", qty: 1000, unit: "packets", from: "Houston", to: "New Orleans", state: "open" } },
      ] },
      houston: { label: "houston", unread: 0, msgs: [{ who: "Imran Ali", text: "Tablets from ClearFlow are at the dock. I'll receive them after lunch." }] },
      "lake-charles": { label: "lake-charles", unread: 0, msgs: [{ who: "Luis Ortega", text: "Shelter count is up to 210 people tonight." }] },
      "stock-moves": { label: "stock-moves", unread: 0, msgs: [{ who: "Imran Ali", text: "Moved 500 bars of soap to A3 for the Pasadena order." }] },
    },
    allotted: [{ name: "Ninth Ward Youth Collective", admin: "Tasha Williams", seats: 3, status: "Active" }],
    plan: { canceled: false },
    ui: { layers: { need: true, offer: true, gik: false, wh: true, ship: true }, panelOpen: false, mview: "list", view: {}, chan: "new-orleans", metric: "cover", whCol: "stock" },
  };
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const thread = (id) => S.threads.find((t) => t.id === id);
  const steps = (t) => (t.kind === "need" ? NEED : OFFER);
  const unread = () => S.inbox.filter((a) => a.unread).length;
  const kindTag = (k, gik) => `<span class="tag ${k}">${k === "need" ? "Need" : "Offer"}</span>${gik ? '<span class="tag gik">GIK</span>' : ""}`;

  function nextSteps() {
    const q = [];
    S.threads.forEach((t) => {
      const n = t.title.toLowerCase();
      if (t.stage === 4 && t.kind === "need") q.push([10, t, `Confirm what arrived: ${n}`]);
      if (t.stage === 1 && t.matches?.length) q.push([9, t, `Pick a match for ${n}`]);
      if (t.stage === 1 && t.requests?.length) q.push([8, t, `${t.requests.length} requests for your ${n}`]);
      if (t.stage === 2) q.push([7, t, `Book shipment: ${n}`]);
      if (t.stage === 5) q.push([4, t, t.gik && t.kind === "need" && !t.receipt?.signed ? `Tax receipt for ${n} is unsigned` : `File the receipt for ${n}`]);
    });
    return q.sort((a, b) => b[0] - a[0]);
  }

  /* ---------- Shell ---------- */
  function shell() {
    const team = S.route === "team";
    const r = S.route;
    $("#top").className = "top" + (team ? " team" : "");
    $("#top").innerHTML = `<button class="ws" popovertarget="wsmenu" aria-label="Switch workspace, now ${team ? "Team" : "Public network"}"><i>${team ? "GC" : "IM"}</i><span><b>${team ? "Team · private" : "Public network"}</b><small>${team ? ORG.name : "Impact Matrix"}</small></span>${ic("down", 16)}</button>
      <div popover id="wsmenu" class="wsmenu"><a href="#/map" ${!team ? 'aria-current="true"' : ""}><i style="background:var(--te)">IM</i><b>Public network</b><small>Needs, offers and shipments across every member organization</small></a><a href="#/team" ${team ? 'aria-current="true"' : ""}><i style="background:var(--or)">GC</i><b>Team · private</b><small>Only people at ${esc(ORG.name)}. Branch figures, internal needs, chat</small></a></div>
      <div class="top-r"><a class="toplink hm" href="#/market" ${r === "market" ? 'aria-current="page"' : ""}>Supplies</a><a class="iconbtn" href="#/market" aria-label="Supplies marketplace" style="${innerWidth > 760 ? "display:none" : ""}">${ic("cart")}</a>
      <button class="iconbtn" data-act="botOpen" aria-label="Open assistant chat" aria-expanded="${BOT.open}">${ic("bot")}</button><a class="iconbtn" href="#/inbox" aria-label="Inbox, ${unread()} unread">${ic("bell")}${unread() ? `<span class="badge">${unread()}</span>` : ""}</a><a class="avatar" href="#/account" aria-label="Account and plan">${ORG.initials}</a></div>`;
    const d = [["map", "Map", "map"], ["match", "Match", "spark"], ["post", "Post", "plus"], ["warehouse", "Warehouse", "box"], ["team", "Team", "team"]];
    $("#dock").innerHTML = d.map(([id, l, i]) => id === "post" ? `<button class="post" data-act="post">${ic(i, 20)}${team ? "Internal" : l}</button>` : `<a href="#/${id}" ${r === id || (id === "map" && r === "s") ? 'aria-current="page"' : ""}>${ic(i, 20)}${l}</a>`).join("");
  }

  /* ---------- Map (public home) ---------- */
  const proj = (c) => { const [lo, la] = CITY[c] || CITY.Houston; return [((lo + 100) / 14) * 880 + 60, ((36 - la) / 9.5) * 560 + 40]; };
  function coast() {
    const pts = [[-97.6, 26.2], [-97.3, 27.6], [-96.6, 28.2], [-95.6, 28.8], [-94.7, 29.3], [-93.8, 29.7], [-92.8, 29.7], [-91.8, 29.5], [-90.9, 29.2], [-89.9, 29.1], [-89.2, 29.3], [-89.6, 30.1], [-88.6, 30.35], [-87.6, 30.3], [-86.4, 30.4]];
    return `<path d="${pts.map(([lo, la], i) => { const x = ((lo + 100) / 14) * 880 + 60, y = ((36 - la) / 9.5) * 560 + 40; return (i ? "L" : "M") + x.toFixed(0) + " " + y.toFixed(0); }).join(" ")}" stroke="#B4BFCC" stroke-width="2" fill="none"/><text x="620" y="590" fill="#B4BFCC" font-size="14" letter-spacing="4" font-family="JetBrains Mono">GULF OF MEXICO</text>`;
  }
  function mapItems() {
    const L = S.ui.layers;
    const mine = S.threads.filter((t) => t.stage < 6 && L[t.kind] && (!L.gik || t.gik)).map((t) => ({ ...t, mine: true, city: t.place }));
    const theirs = S.others.filter((o) => L[o.kind] && (!L.gik || o.gik));
    return [...mine, ...theirs];
  }
  const V_map = () => {
    const L = S.ui.layers;
    const items = mapItems();
    const mob = innerWidth <= 760, fs = mob ? 13 : 12, pr = mob ? 9 : 8, js = 1;
    const grid = []; for (let x = -350; x < 1000; x += 50) for (let y = -50; y < 650; y += 50) grid.push(`<circle cx="${x}" cy="${y}" r="1.2" fill="#D6DDE6"/>`);
    const labels = Object.keys(CITY).filter((c) => !(mob && c === "Beaumont")).map((c) => { const [x, y] = proj(c); const l = c === "Beaumont"; return `<circle cx="${x}" cy="${y}" r="2" fill="#B4BFCC"/><text x="${l ? x - 9 * js : x + 9 * js}" y="${y + (l ? 16 * js : 4 * js)}" text-anchor="${l ? "end" : "start"}" fill="#5E6B7D" font-size="${fs}" font-family="JetBrains Mono">${c}</text>`; }).join("");
    const routes = L.ship ? S.threads.filter((t) => t.ship && t.stage === 3).map((t) => { const [a, b] = proj(t.match.city), [c, d] = proj(t.place); return `<path class="route" d="M${a} ${b} Q ${(a + c) / 2 + 40} ${Math.max(30, Math.min(b, d) - 60)} ${c} ${d}" stroke="#F27A1A" stroke-width="2.5" fill="none"/>`; }).join("") : "";
    const wh = L.wh ? S.warehouses.map((w) => { const [x, y] = proj(w.city); return `<g class="pin" tabindex="0" role="button" aria-label="${esc(w.name)}" data-act="goWh"><rect x="${x - 9}" y="${y + 10}" width="18" height="18" fill="transparent"/><rect x="${x - 7}" y="${y + 12}" width="14" height="14" rx="2" fill="#FFFFFF" stroke="#3A4A5E" stroke-width="2"/></g>`; }).join("") : "";
    const jitter = {};
    const pins = items.map((t) => { const k = t.city; jitter[k] = (jitter[k] || 0) + 1; let [x, y] = proj(k); const j = jitter[k] - 1; x += [0, 18, -18, 0, 18, -18][j % 6] * js; y += [0, -12, -12, -24, -24, -24][j % 6] * js; const col = t.kind === "need" ? "#3552C9" : "#0B7A68"; return `<g class="pin" tabindex="0" role="button" aria-label="${t.mine ? "Yours: " : ""}${esc(t.title)}, ${k}" data-act="${t.mine ? "open" : "peek"}" data-id="${t.id}"><circle cx="${x}" cy="${y}" r="${pr * 2}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${pr}" fill="${t.mine ? col : "#FFFFFF"}" stroke="${col}" stroke-width="2.5"/></g>`; }).join("");
    const nx = nextSteps();
    const counts = { need: items.filter((i) => i.kind === "need").length, offer: items.filter((i) => i.kind === "offer").length, ship: S.threads.filter((t) => t.stage === 3).length };
    const lay = [["need", "Needs", "#3552C9"], ["offer", "Offers", "#0B7A68"], ["gik", "GIK only", "#B07400"], ["wh", "Warehouses", "#3A4A5E"], ["ship", "Shipments", "#F27A1A"]];
    return `<div class="mapstage ${S.ui.mview === "list" ? "listmode" : ""}"><div class="mapscroll" data-fx=".5" style="--z:${zl()}"><svg viewBox="${mob ? "120 85 740 460" : "-360 -10 1380 660"}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of the Gulf Coast and South Central US with needs, offers, warehouses and shipments"><rect x="-400" y="-100" width="1500" height="800" fill="#FFFFFF"/>${grid.join("")}${coast()}${labels}${routes}${wh}${pins}</svg></div><div class="zoom" role="group" aria-label="Map zoom"><button type="button" data-act="zoomIn" aria-label="Zoom in" ${zl() >= 4 ? "disabled" : ""}>+</button><button type="button" data-act="zoomOut" aria-label="Zoom out" ${zl() <= 1 ? "disabled" : ""}>&minus;</button></div>
      <div class="layers" role="group" aria-label="Map layers">${lay.map(([k, l, c]) => `<button class="chip row" style="gap:6px" aria-pressed="${!!L[k]}" data-act="layer" data-v="${k}"><span class="shape" style="background:${c}"></span>${l}</button>`).join("")}</div>
      <section class="panel ${S.ui.panelOpen ? "open" : ""}" aria-labelledby="ph">
        <div class="panel-h"><button class="grab" data-act="panel" aria-label="${S.ui.panelOpen ? "Collapse" : "Expand"} list" aria-expanded="${S.ui.panelOpen}"></button><div class="row sp"><h1 id="ph" style="font-size:18px">Your next steps</h1><span class="mono mu">${nx.length}</span></div></div>
        <div class="nexts">${nx.slice(0, 3).map(([, t, txt]) => `<a class="nx" href="#/s/${t.id}"><span>${esc(txt)}</span>${ic("right", 16)}<span class="mono mu" style="font-weight:500">${t.id} · ${steps(t)[Math.min(t.stage, 5)]}</span></a>`).join("") || '<p class="mu">Nothing waiting on you.</p>'}</div>
        <div class="inview"><div class="row sp" style="padding:12px 16px 4px"><span class="eyebrow">On the map · ${items.length}</span><button class="link" data-act="panel">${S.ui.panelOpen ? "Less" : ""}</button></div><ul>${items.map((t) => `<li><a href="${t.mine ? "#/s/" + t.id : "#"}" data-act="${t.mine ? "" : "peek"}" data-id="${t.id}">${kindTag(t.kind)}<b style="font-size:13px">${esc(t.title)}</b><span class="mono mu">${t.mine ? "Yours" : ""}</span><span class="sub">${fmt(t.qty)} ${t.unit} · ${t.city}${t.org ? " · " + esc(t.org) : ""}${t.gik ? " · GIK" : ""}</span></a></li>`).join("")}</ul></div>
      </section>
      <div class="kpis" aria-label="In view"><div class="kpi"><b>${counts.need}</b><span>needs</span></div><div class="kpi"><b>${counts.offer}</b><span>offers</span></div><div class="kpi"><b>${counts.ship}</b><span>moving now</span></div></div><button class="mtoggle" data-act="mview" aria-label="${S.ui.mview === "list" ? "Show map" : "Show list"}">${S.ui.mview === "list" ? ic("map", 18) + "Map" : ic("listv", 18) + "List"}</button></div>`;
  };

  /* ---------- Story viewer ---------- */
  function story(id) {
    const t = thread(id);
    if (!t) return "";
    const st = steps(t);
    const cur = Math.min(t.stage, 5);
    const v = Math.min(S.ui.view[id] ?? cur, cur);
    const closed = t.stage > 5;
    const segs = st.map((n, i) => `<button class="${i < t.stage ? "d" : i === t.stage ? "c" : ""} ${i === v ? "v" : ""}" ${i > cur ? "disabled" : ""} data-act="sview" data-id="${id}" data-v="${i}" aria-label="Step ${i + 1}: ${n}${i < t.stage ? ", done" : i === t.stage ? ", now" : ""}"></button>`).join("");
    const body = closed && v === 5 ? closedBody(t) : v < t.stage ? doneBody(t, v) : nowBody(t, v);
    return `<div class="story-bg" data-act="closeStory" data-self="1"><article class="story" role="dialog" aria-modal="true" aria-labelledby="st-h">
      <div class="segs">${segs}</div>
      <header class="story-h"><div class="stack" style="gap:6px"><div class="row">${kindTag(t.kind, t.gik)}<span class="mono mu">${t.id}</span></div><h1 id="st-h" tabindex="-1" style="font-size:20px">${esc(t.title)}</h1><span class="mono" style="color:${v < t.stage ? "var(--te)" : "var(--or)"}">${v + 1}/6 · ${st[v]}${v < t.stage ? " · done" : closed ? " · closed" : " · now"}</span></div><a class="iconbtn" href="#/map" aria-label="Close">${ic("x")}</a></header>
      <div class="story-b">${body}</div>
      <footer class="story-f"><button class="btn" data-act="sview" data-id="${id}" data-v="${v - 1}" ${v === 0 ? "disabled" : ""} aria-label="Previous step">${ic("left")}</button>${storyCta(t, v)}<button class="btn" data-act="sview" data-id="${id}" data-v="${v + 1}" ${v >= cur ? "disabled" : ""} aria-label="Next step">${ic("right")}</button></footer>
    </article></div>`;
  }
  function storyCta(t, v) {
    if (v < t.stage) return `<button class="btn grow" data-act="sview" data-id="${t.id}" data-v="${Math.min(t.stage, 5)}">Jump to now</button>`;
    return `<div class="grow mono mu" style="align-self:center;text-align:center">${t.stage > 5 ? "Closed" : "Act above"}</div>`;
  }
  function doneBody(t, v) {
    const m = t.match;
    const lines = [
      [`Posted ${t.posted}`, `${fmt(t.qty)} ${t.unit} · ${t.kind === "need" ? "deliver to" : "pick up in"} ${t.place} · by ${t.by}`],
      [`${t.kind === "need" ? "Accepted" : "Approved"} ${m?.org}`, `${fmt(m?.qty)} ${t.unit} from ${m?.city}${m?.price ? " · " + usd(m.price) : " · free"}`],
      [`${t.ship?.mode}`, `${t.ship?.ref}`],
      [`Arrived ${t.ship?.arrived || ""}`, `${t.ship?.ref}`],
      [`${fmt(t.recv?.qty)} ${t.unit} received`, `Condition: ${t.recv?.cond}`],
      ["Receipt filed", ""],
    ][v];
    return `<div class="stack" style="gap:6px"><span style="color:var(--te)">${ic("check", 28)}</span><div class="big" style="font-size:24px">${esc(lines[0])}</div><p class="tx2">${esc(lines[1])}</p></div>`;
  }
  function closedBody(t) {
    return `<div class="stack"><span style="color:var(--te)">${ic("check", 32)}</span><div class="big">Closed</div><p class="tx2">Every step is done and the ${t.gik ? "tax receipt" : "receipt"} is filed.</p><a class="btn p" href="#/map">Back to the map</a><button class="btn" data-act="repost" data-id="${t.id}">Post this again</button></div>`;
  }
  function nowBody(t, v) {
    const m = t.match;
    if (v === 1 && t.kind === "need") return `<p class="tx2">${t.matches.length} matches. Swipe to compare; the first fits best.</p><div class="carousel" tabindex="0" aria-label="Matches">${t.matches.map((x, k) => `<div class="mcard ${k === 0 ? "best" : ""}"><div class="row sp"><span class="mono" style="color:var(--te)">${x.score}/100</span>${x.gik ? '<span class="tag gik">GIK</span>' : x.price ? '<span class="tag">Paid</span>' : ""}</div><h2>${esc(x.org)}</h2><dl class="kv"><dt>Covers</dt><dd>${fmt(x.qty)} of ${fmt(t.qty)}</dd><dt>From</dt><dd>${x.city}, ${x.mi} mi</dd><dt>Ready</dt><dd>${x.ready}</dd><dt>Cost</dt><dd>${x.price ? usd(x.price) : "Free"}</dd></dl><ul class="why">${x.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul><button class="btn ${k === 0 ? "p" : ""} block" data-act="accept" data-id="${t.id}" data-m="${x.id}">Accept</button></div>`).join("")}</div>`;
    if (v === 1) return t.requests.length ? `<p class="tx2">Approve one or more. Each approval becomes its own shipment.</p>${t.requests.map((r) => `<div class="mcard"><h2>${esc(r.org)}</h2><dl class="kv"><dt>Asks for</dt><dd>${fmt(r.qty)} ${t.unit}</dd><dt>Distance</dt><dd>${r.mi} mi</dd></dl><p class="tx2" style="font-size:13px">${esc(r.note)}</p><button class="btn p block" data-act="approve" data-id="${t.id}" data-r="${r.id}">Approve</button></div>`).join("")}` : `<p class="tx2">No requests yet. Members near ${t.place} can see this offer.</p><a class="btn" href="#/match">See who might need it</a><button class="btn q" data-act="demoReq" data-id="${t.id}">Simulate a request (demo)</button>`;
    if (v === 2) { const a = t.kind === "need" ? m.city : t.place, b = t.kind === "need" ? t.place : m.city; return `<p class="tx2">${a} → ${b}. How should it move?</p><form class="stack" data-form="ship" data-id="${t.id}"><div class="tiles">
        <label><input type="radio" name="mode" value="${t.kind === "need" ? "Giver delivers" : "Receiver picks up"}" checked><b>${t.kind === "need" ? "Giver delivers" : "Receiver picks up"}</b><span class="mono">Free</span><small>3–4 days</small></label>
        <label><input type="radio" name="mode" value="Lone Star Freight"><b>Lone Star Freight</b><span class="mono">$540</span><small>Door to door, tracked, 2 days</small></label>
        <label><input type="radio" name="mode" value="Gulf Cargo"><b>Gulf Cargo</b><span class="mono">$410</span><small>Shared truck, 3 days</small></label></div>
        <label class="field"><span>Pickup date</span><input type="date" name="date" value="2026-12-16" required></label><button class="btn p lg">${ic("truck")}Book shipment</button></form>`; }
    if (v === 3) { const p = t.ship.prog ?? 0.2; return `<div class="big">${t.ship.eta ? "Due " + t.ship.eta : "On the way"}</div><p class="tx2">${esc(t.ship.mode)} · ${t.ship.ref}</p><div class="leg" aria-label="${Math.round(p * 100)} percent of the way"><div class="done" style="width:${p * 100}%"></div><div class="truck" style="left:${p * 100}%">${ic("truck", 16)}</div><span class="end" style="left:0">${m.city}</span><span class="end" style="right:0">${t.kind === "need" ? t.place : m.city}</span></div><button class="btn" data-act="msg" data-v="${esc(t.ship.mode)}">Message the carrier</button><button class="btn q" data-act="arrive" data-id="${t.id}">Mark as arrived (demo)</button>`; }
    if (v === 4 && t.kind === "offer") return `<p class="tx2">${esc(m.org)} confirms what arrived. You'll get it in your inbox.</p><button class="btn q" data-act="theyConfirm" data-id="${t.id}">They confirm (demo)</button>`;
    if (v === 4) return `<p class="tx2">Arrived ${t.ship.arrived}. Count it.</p><form class="stack" data-form="recv" data-id="${t.id}"><div class="stepper"><button type="button" data-act="step" data-v="-100" aria-label="100 fewer">−</button><input type="number" name="qty" id="rq" value="${m.qty}" aria-label="Quantity received"><button type="button" data-act="step" data-v="100" aria-label="100 more">+</button></div><p class="mono mu" style="text-align:center">Expected ${fmt(m.qty)} ${t.unit}</p>
      <div class="seg2" role="group" aria-label="Condition">${["Good", "Some damaged", "Rejected"].map((c, k) => `<button type="button" aria-pressed="${k === 0}" data-act="cond" data-v="${c}">${c}</button>`).join("")}</div><input type="hidden" name="cond" id="rc" value="Good">
      <label class="check" style="border-color:var(--line2)"><input type="checkbox" name="stock" checked style="accent-color:var(--te)"><span>Shelve it in Houston central warehouse</span></label><button class="btn p lg">Confirm receipt</button></form>`;
    if (v === 5) {
      if (t.kind === "offer" && t.gik) return `<div class="receipt"><div class="eyebrow">Tax receipt · in-kind gift (IRS)</div><p class="tx2">${esc(m.org)} needs a tax receipt signed by you, the giver.</p><dl class="kv"><dt>Goods</dt><dd>${fmt(m.qty)} ${t.unit}</dd><dt>Fair market value</dt><dd>${usd(Math.round(m.qty * 0.6))}</dd></dl></div><form class="stack" data-form="sign" data-id="${t.id}"><label class="field"><span>Type your full name to sign</span><input type="text" name="sig" required placeholder="${ORG.user}"></label><button class="btn p lg">Sign and send</button></form>`;
      if (t.gik && !t.receipt?.signed) return `<div class="receipt"><div class="eyebrow">Tax receipt · in-kind gift (IRS)</div><p class="tx2">Sent to ${esc(m.org)} for their signature${t.receipt?.sent ? " on " + t.receipt.sent : ""}. Not signed yet.</p></div><button class="btn p lg" data-act="remind" data-id="${t.id}">Send reminder</button><button class="btn q" data-act="signs" data-id="${t.id}">Giver signs (demo)</button>`;
      return `<div class="receipt"><div class="eyebrow">${t.gik ? "Tax receipt · signed by giver" : "Receipt"}</div><dl class="kv"><dt>Goods</dt><dd>${fmt(t.recv?.qty ?? m.qty)} ${t.unit}</dd><dt>${t.kind === "need" ? "From" : "To"}</dt><dd>${esc(m.org)}</dd><dt>Number</dt><dd class="mono">RC-${t.id.slice(2)}</dd></dl></div><button class="btn" data-act="pdf">Download PDF</button><button class="btn p lg" data-act="closeT" data-id="${t.id}">File and close</button>`;
    }
    return `<p class="tx2">Posted.</p>`;
  }

  /* ---------- Other pages ---------- */
  const V = {};
  V.map = () => V_map();
  V.s = () => V_map();

  V.match = () => {
    if (!S.deck) buildDeck();
    const c = S.deck[S.deckI];
    if (!c) return `<div class="page deck"><div class="phead"><div><h1>Match</h1><p>You've been through every suggestion.</p></div></div><div class="card pad stack"><p class="tx2">New suggestions arrive as members post. You'll see them in your inbox.</p><div class="row wrap"><a class="btn p" href="#/map">Back to the map</a>${S.deckHist.length ? '<button class="btn" data-act="undo">Undo last</button>' : ""}</div></div></div>`;
    return `<div class="page deck"><div class="phead"><div><h1>Match</h1><p>One suggestion at a time. Accept moves it to shipment; skip hides it for a week.</p></div><span class="mono mu">${S.deckI + 1} of ${S.deck.length}</span></div>
      <article class="card pair" aria-label="Suggestion">
        <div class="side"><div class="row">${c.left.tag}</div><h2 style="font-size:19px">${esc(c.left.title)}</h2><p class="tx2">${esc(c.left.sub)}</p></div>
        <div class="link-col"><div class="score" aria-label="Fit ${c.score} out of 100">${c.score}</div></div>
        <div class="side"><div class="row">${c.right.tag}</div><h2 style="font-size:19px">${esc(c.right.title)}</h2><p class="tx2">${esc(c.right.sub)}</p><ul class="why">${c.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>
      </article>
      <div class="deckbar"><button class="btn lg" data-act="undo" ${S.deckHist.length ? "" : "disabled"}>Undo</button><button class="btn lg" data-act="skip">Skip</button><button class="btn p lg" data-act="deckAccept">Accept</button></div>
      <p class="mu" style="font-size:12px;margin-top:14px">Ranked by quantity covered, distance, ready date against needed-by date, expiry, and past exchanges between the two organizations. Nothing moves until you accept.</p></div>`;
  };
  function buildDeck() {
    S.deck = [];
    S.threads.filter((t) => t.kind === "need" && t.stage === 1 && t.matches?.length).forEach((t) => t.matches.slice(0, 2).forEach((m) => S.deck.push({ kind: "need", t: t.id, m: m.id, score: m.score, left: { tag: kindTag("need") + '<span class="mono mu">Yours</span>', title: `${t.title}, ${fmt(t.qty)} ${t.unit}`, sub: `${t.place} · by ${t.by}` }, right: { tag: kindTag("offer", m.gik), title: `${m.org}`, sub: `${fmt(m.qty)} ${t.unit} · ${m.city}, ${m.mi} mi · ${m.price ? usd(m.price) : "free"}` }, why: m.why })));
    const soap = S.stock.find((s) => s.item === "Bar soap");
    S.deck.push({ kind: "stock", other: "P-300", score: 88, left: { tag: '<span class="tag">Your stock</span>', title: `Bar soap, ${fmt(soap.on - soap.res)} free`, sub: "Houston central · bin A3" }, right: { tag: kindTag("need", true), title: "Beaumont Women's Alliance needs 1,000 bars", sub: "Beaumont, 85 mi" }, why: ["You hold 3× what they ask for", "Not reserved for anything", "GIK: you sign their tax receipt"] });
    S.deck.push({ kind: "claim", other: "P-309", score: 74, left: { tag: kindTag("offer") + '<span class="mono mu">Yours</span>', title: "Tarps 12 × 18 ft, 150", sub: "No requests in 3 days" }, right: { tag: kindTag("need", true), title: "Capital Area Flood Desk", sub: "Baton Rouge, 270 mi · asked for lanterns and tarps" }, why: ["Flooded homes need roof cover", "Can ride with the New Orleans transfer"] });
  }

  V.inbox = () => `<div class="page" style="max-width:820px"><div class="phead"><div><h1>Inbox</h1></div><button class="btn" data-act="readAll" ${unread() ? "" : "disabled"}>Mark all read</button></div>
    <ul class="ilist">${S.inbox.map((a) => `<li class="item"><span class="${a.unread ? "u" : "r"}" aria-label="${a.unread ? "Unread" : "Read"}"></span><div><div style="font-weight:${a.unread ? 700 : 600}">${esc(a.text)}</div><div class="mu" style="font-size:13px">${esc(a.sub)} · <span class="mono">${a.when}</span></div></div>${a.done ? `<div class="acts"><span class="tag ok">${esc(a.done)}</span></div>` : `<div class="acts">${a.acts.map(([act, l, v], k) => `<button class="btn sm ${k === 0 ? "p" : ""}" data-act="${act}" data-id="${v}" data-ib="${a.id}">${l}</button>`).join("")}</div>`}</li>`).join("")}</ul></div>`;

  V.warehouse = () => {
    const gate = S.incoming.filter((i) => i.status === "At the dock").length, pack = S.outgoing.filter((o) => o.status === "To pack").length;
    const cols = { incoming: "Incoming", stock: "On shelves", outgoing: "Outgoing" };
    const col = (k, inner, n) => `<section class="col ${S.ui.whCol === k ? "on" : ""}" aria-labelledby="c-${k}"><div class="col-h"><h2 id="c-${k}">${cols[k]}</h2><span class="mono mu">${n}</span></div><ul>${inner || '<li class="mu" style="padding:8px">Empty</li>'}</ul></section>`;
    const inc = S.incoming.map((i) => `<li class="wcard"><div class="row sp"><span class="mono mu">${i.ref}</span><span class="tag ${i.status === "At the dock" ? "gik" : ""}">${i.status}${i.eta ? " · " + i.eta : ""}</span></div><b>${esc(i.item)}</b><span class="mu" style="font-size:12px">${fmt(i.qty)} ${i.unit} · ${esc(i.from)}</span><div class="row">${i.status === "At the dock" ? `<button class="btn sm p" data-act="wz" data-v="receive" data-ref="${i.ref}">Receive</button>` : ""}${i.thread ? `<a class="btn sm q" href="#/s/${i.thread}">Story</a>` : ""}</div></li>`).join("");
    const st = S.stock.map((s, k) => { const free = s.on - s.res, low = free < s.reorder; return `<li class="wcard"><div class="row sp"><b>${esc(s.item)}</b><span class="mono mu">${s.bin}</span></div><div class="meter" aria-hidden="true"><i class="${low ? "low" : ""}" style="width:${Math.min(100, (free / (s.reorder * 3)) * 100)}%"></i></div><div class="row sp" style="font-size:12px"><span class="${low ? "" : "mu"}" style="${low ? "color:var(--bad)" : ""}">${fmt(free)} free${s.res ? ` · ${fmt(s.res)} reserved` : ""}</span><span class="mu">reorder at ${fmt(s.reorder)}</span></div><div class="row">${low ? `<button class="btn sm p" data-act="needFrom" data-k="${k}">Post a need</button>` : free > s.reorder * 3 ? `<button class="btn sm" data-act="offerFrom" data-k="${k}">Offer surplus</button>` : ""}<button class="btn sm q" data-act="wz" data-v="count" data-k="${k}">Count</button></div></li>`; }).join("");
    const out = S.outgoing.map((o, k) => `<li class="wcard"><div class="row sp"><span class="mono mu">${o.ref}</span><span class="tag ${o.status === "To pack" ? "gik" : o.status === "Packed" ? "ok" : ""}">${o.status}</span></div><b>${esc(o.item)}</b><span class="mu" style="font-size:12px">${fmt(o.qty)} ${o.unit} → ${esc(o.to)}</span><div class="row">${o.status === "To pack" ? `<button class="btn sm p" data-act="wz" data-v="pack" data-ref="${o.ref}">Pack</button>` : o.status === "Packed" ? `<button class="btn sm t" data-act="dispatch" data-k="${k}">Dispatch</button>` : ""}${o.thread ? `<a class="btn sm q" href="#/s/${o.thread}">Story</a>` : ""}</div></li>`).join("");
    return `<div class="page"><div class="phead"><div><div class="eyebrow">Warehouse admin · Imran Ali</div><h1>Houston central warehouse</h1></div><button class="btn" data-act="wz" data-v="list">${ic("plus", 16)}List stock</button></div>
      <div class="ops">${[["receive", "Receive goods", `${gate} at the dock`], ["pack", "Pack order", `${pack} to pack`], ["move", "Move stock", "Between bins"], ["count", "Count stock", "2 due Friday"]].map(([v, b, s], i) => `<button class="op" data-act="wz" data-v="${v}"><span class="n">${i + 1}</span><b>${b}</b><span>${s}</span></button>`).join("")}</div>
      <div class="colnav seg2" role="group" aria-label="Column">${Object.entries(cols).map(([k, l]) => `<button aria-pressed="${S.ui.whCol === k}" data-act="whCol" data-v="${k}">${l}</button>`).join("")}</div>
      <div class="board">${col("incoming", inc, S.incoming.length)}${col("stock", st, S.stock.length)}${col("outgoing", out, S.outgoing.length)}</div></div>`;
  };

  V.market = () => {
    const b = Object.entries(S.basket);
    return `<div class="page"><div class="phead"><div><h1>Supplies marketplace</h1><p>Paid goods from suppliers and member organizations.</p></div><button class="btn" data-act="sell">${ic("plus", 16)}Sell something</button></div>
    <div class="market"><div class="card" role="list">${S.products.map((p) => `<div class="prod" role="listitem"><div><b>${esc(p.item)}</b><div class="mu" style="font-size:13px">${esc(p.sup)} · ${p.city}</div></div><div class="row"><span class="mono">$${p.price}/${p.per}</span><button class="btn sm ${S.basket[p.id] ? "t" : ""}" data-act="basket" data-id="${p.id}" aria-pressed="${!!S.basket[p.id]}">${S.basket[p.id] ? "On quote list" : "Add to quote list"}</button></div></div>`).join("")}</div>
      <aside class="card pad stack basket" aria-labelledby="bq"><h2 id="bq">Quote list</h2>${b.length ? b.map(([id, q]) => { const p = S.products.find((x) => x.id === id); return `<label class="field"><span>${esc(p.item)}</span><input type="number" min="${p.moq}" value="${q}" data-bq="${id}" aria-label="Quantity of ${esc(p.item)}"></label>`; }).join("") + `<label class="field"><span>Deliver to</span><select id="bqto">${S.branches.map((c) => `<option>${c}</option>`).join("")}</select></label><button class="btn p" data-act="requestQuotes">Request ${b.length} quote${b.length > 1 ? "s" : ""}</button>` : '<p class="mu">Add items to ask several suppliers for prices at once.</p>'}
      ${S.quotes.length ? `<div class="eyebrow" style="margin-top:8px">Quotes</div>${S.quotes.map((q, k) => `<div class="row sp" style="border-top:1px solid var(--line);padding-top:10px"><div><b style="font-size:13px">${esc(q.item)}</b><div class="mu" style="font-size:12px">${esc(q.sup)} · ${fmt(q.qty)}</div></div>${q.price ? (q.thread ? `<a class="btn sm q" href="#/s/${q.thread}">Story</a>` : `<button class="btn sm p" data-act="acceptQuote" data-k="${k}">Accept ${usd(q.price)}</button>`) : '<span class="tag">Waiting</span>'}</div>`).join("")}` : ""}</aside></div></div>`;
  };

  V.team = () => {
    const ch = S.channels[S.ui.chan];
    const m = S.metrics[S.ui.metric];
    const spark = (h, bad) => { const lo = Math.min(...h), hi = Math.max(...h) || 1; return `<svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="${h.map((v, i) => `${i ? "L" : "M"}${i * 20} ${24 - ((v - lo) / (hi - lo || 1)) * 22}`).join(" ")}" stroke="${bad ? "#B93A26" : "#007F7E"}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/></svg>`; };
    const val = (v) => (S.ui.metric === "served" ? fmt(v) : v + m.unit);
    const slug = (b) => b.toLowerCase().replace(/ /g, "-");
    return `<div class="teamw"><nav class="chans" aria-label="Channels"><div class="eyebrow" style="padding:4px 10px 8px">Channels · private</div>${Object.entries(S.channels).map(([k, c]) => `<a href="#/team" data-act="chan" data-v="${k}" aria-current="${S.ui.chan === k}"># ${c.label}${c.unread ? `<span class="n">${c.unread}</span>` : ""}</a>`).join("")}<div class="eyebrow" style="padding:16px 10px 8px">Only people at ${esc(ORG.name)} see this workspace.</div></nav>
      <section class="conv"><div class="pinned"><div class="row sp wrap"><div class="row" style="gap:8px"><span class="tag team">Pinned</span><b>Branch board · ${m.label}</b></div><div class="row wrap" style="gap:6px" role="group" aria-label="Metric">${Object.entries(S.metrics).map(([k, x]) => `<button class="chip" aria-pressed="${S.ui.metric === k}" data-act="metric" data-v="${k}">${x.label}</button>`).join("")}</div></div>
        <div class="tiles5">${S.branches.map((b, i) => { const bad = m.bad(m.now[i]); return `<button class="btile ${bad ? "bad" : ""}" data-act="chan" data-v="${S.channels[slug(b)] ? slug(b) : "all-branches"}" title="${b}: ${months.map((mo, k) => mo + " " + val(m.hist[i][k])).join(", ")}"><span>${b}</span><b>${val(m.now[i])}</b>${spark(m.hist[i], bad)}</button>`; }).join("")}</div></div>
        <div class="log" id="log" aria-live="polite">${ch.msgs.map((x, k) => `<div class="msg"><span class="av">${x.who.split(" ").map((w) => w[0]).join("")}</span><div><b style="font-size:13px">${esc(x.who)}</b><p>${esc(x.text)}</p>${x.card ? actionCard(x.card, k) : ""}</div></div>`).join("")}</div>
        <form class="composer" data-form="chat"><input type="text" name="msg" placeholder="Message # ${ch.label}" aria-label="Message" autocomplete="off"><button class="btn" type="button" data-act="post">Internal need</button><button class="btn p">Send</button></form></section></div>`;
  };
  function actionCard(c, k) {
    if (c.type === "transfer") return `<div class="acard ${c.state !== "open" ? "done" : ""}"><div class="row sp"><span class="eyebrow">Transfer request</span>${c.state === "open" ? "" : `<span class="tag ok">${c.state}</span>`}</div><b>${fmt(c.qty)} ${c.unit} of ${c.item.toLowerCase()}</b><span class="mu" style="font-size:13px">${c.from} → ${c.to} · Houston has ${fmt(S.stock.find((s) => s.item === c.item)?.on || 0)} on the shelf</span>${c.state === "open" ? `<div class="row wrap"><button class="btn sm p" data-act="approveTransfer" data-k="${k}">Approve and create packing order</button><button class="btn sm" data-act="declineTransfer" data-k="${k}">Decline</button></div>` : c.out ? `<a class="link" href="#/warehouse">${c.out} in the warehouse</a>` : ""}</div>`;
    if (c.type === "ineed") return `<div class="acard ${c.state !== "open" ? "done" : ""}"><div class="row sp"><span class="eyebrow">Internal need · team only</span>${c.state === "open" ? "" : `<span class="tag ok">${c.state}</span>`}</div><b>${fmt(c.qty)} ${c.unit} of ${esc(c.item.toLowerCase())}</b><span class="mu" style="font-size:13px">For ${c.to} · by ${c.by}</span>${c.state === "open" ? `<div class="row wrap"><button class="btn sm p" data-act="fillInternal" data-k="${k}">Fill from Houston stock</button><button class="btn sm" data-act="publishNeed" data-k="${k}">Post to public network</button></div>` : c.link ? `<a class="link" href="${c.link}">${c.linkText}</a>` : ""}</div>`;
    return "";
  }

  V.account = () => `<div class="page" style="max-width:980px"><div class="phead"><div><div class="eyebrow">Admin</div><h1>${esc(ORG.name)}</h1><p>501(c)(3) nonprofit · Houston, TX · EIN 00-0000000 (sample)</p></div></div>
    <div class="stack">
      <section class="card pad stack" aria-labelledby="pl"><div class="row sp"><h2 id="pl">Your plan</h2>${S.plan.canceled ? '<span class="tag bad">Ends Jan 3, 2027</span>' : '<span class="tag ok">Active</span>'}</div>
        <div class="row wrap" style="gap:28px"><div><div class="eyebrow">Covers</div><b>Impact Matrix + Impact Volunteer</b></div><div><div class="eyebrow">Seats</div><b class="mono">5 of 8</b></div><div><div class="eyebrow">${S.plan.canceled ? "Access until" : "Renews"}</div><b>Jan 3, 2027</b></div><div><div class="eyebrow">Billing</div><b>Yearly</b></div></div>
        <div class="row wrap">${S.plan.canceled ? '<button class="btn p" data-act="keepPlan">Keep my plan</button>' : '<button class="btn" data-act="na">Invoices</button><button class="btn" data-act="na">Add seats</button>'}</div></section>
      <section class="card pad stack" aria-labelledby="al"><h2 id="al">Organizations you pay for</h2><p class="tx2">They keep their own account; you pay for it.</p>
        ${S.allotted.map((a) => `<div class="row sp" style="border-top:1px solid var(--line);padding-top:10px"><div><b>${esc(a.name)}</b><div class="mu" style="font-size:12px">${esc(a.admin)} · ${a.seats} seats</div></div><span class="tag ${a.status === "Active" ? "ok" : "gik"}">${a.status}</span></div>`).join("")}<div><button class="btn p" data-act="allot">Pay for another organization</button></div></section>
      ${S.plan.canceled ? "" : `<section class="card pad stack" style="border-color:rgba(255,138,122,.35)" aria-labelledby="cx"><h2 id="cx">Cancel subscription</h2><p class="tx2">Ends Impact Matrix and Impact Volunteer for your organization at the end of the paid period.</p><div><button class="btn danger" data-act="cancel">Cancel subscription</button></div></section>`}
    </div></div>`;

  /* ---------- Dialog / wizard ---------- */
  const dlg = $("#dlg");
  let wz = null;
  function openWizard(w) { wz = { i: 0, data: {}, ...w }; drawWizard(); dlg.showModal(); }
  function drawWizard() {
    const st = wz.steps[wz.i];
    const last = wz.i === wz.steps.length - 1;
    dlg.innerHTML = `<form id="wzf" novalidate><div class="dlg-h"><h1 id="dlg-title">${wz.title}</h1><button type="button" class="iconbtn" data-wz="close" aria-label="Close">${ic("x")}</button></div>
      <div class="dlg-b"><div class="wzsteps" aria-hidden="true">${wz.steps.map((_, i) => `<i class="${i <= wz.i ? "d" : ""}"></i>`).join("")}</div><div class="eyebrow">Step ${wz.i + 1} of ${wz.steps.length}</div><div class="q" tabindex="-1" id="wzq">${st.q}</div>${st.body(wz.data)}<p class="mono" id="wzerr" style="color:var(--bad);min-height:18px" aria-live="polite"></p></div>
      <div class="dlg-f"><button type="button" class="btn q" data-wz="${wz.i ? "back" : "close"}">${wz.i ? "Back" : "Cancel"}</button><button class="btn ${wz.danger && last ? "danger" : "p"}" data-wz="next">${last ? wz.done : "Next"}</button></div></form>`;
    const f = dlg.querySelector(".dlg-b input:not([type=hidden]), .dlg-b select, .dlg-b .choices button");
    (f || $("#wzq")).focus();
    st.mount && st.mount(wz.data);
  }
  dlg.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wz], [data-pick]");
    if (!b) return;
    if (b.dataset.pick !== undefined) { e.preventDefault(); const [k, v] = b.dataset.pick.split("="); wz.data[k] = v; b.parentElement.querySelectorAll("[data-pick]").forEach((x) => x.setAttribute("aria-pressed", x === b)); return; }
    const a = b.dataset.wz;
    if (a === "close") { e.preventDefault(); dlg.close(); }
    if (a === "back") { e.preventDefault(); collect(); wz.i--; drawWizard(); }
  });
  dlg.addEventListener("submit", (e) => {
    e.preventDefault();
    collect();
    const st = wz.steps[wz.i];
    const err = st.check ? st.check(wz.data) : "";
    if (err) { $("#wzerr").textContent = err; return; }
    if (wz.i < wz.steps.length - 1) { wz.i++; drawWizard(); return; }
    dlg.close();
    wz.finish(wz.data);
  });
  function collect() { dlg.querySelectorAll(".dlg-b [name]").forEach((el) => { wz.data[el.name] = el.type === "checkbox" ? el.checked : el.value; }); }
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    let down = false;
    const out = (e) => { const r = dlg.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    dlg.addEventListener("pointerdown", (e) => (down = out(e)));
    dlg.addEventListener("pointerup", (e) => { if (down && out(e)) dlg.close(); });
  }
  const choices = (key, opts, cur) => `<div class="choices">${opts.map((o) => `<button type="button" data-pick="${key}=${esc(o)}" aria-pressed="${cur === o}">${esc(o)}</button>`).join("")}</div>`;

  function postWizard(pre = {}) {
    const team = S.route === "team" || pre.team;
    openWizard({
      title: team ? "Internal need · team only" : "Post",
      done: team ? "Post to team" : "Post and find matches",
      data: { kind: team ? "need" : pre.kind, title: pre.title || "", qty: pre.qty || "", unit: pre.unit || "", place: pre.place || "Houston", by: "2026-12-28", gik: pre.gik ? "Yes" : undefined },
      steps: [
        { q: team ? "What does a branch need?" : "Do you need something, or have something to give?", body: (d) => (team ? "" : choices("kind", ["need", "offer"], d.kind).replace(">need<", ">I need something<").replace(">offer<", ">I have something to give<")) + `<label class="field"><span>What is it?</span><input type="text" name="title" value="${esc(d.title)}" placeholder="For example: wool blankets"></label>`, check: (d) => (!d.kind ? "Pick need or offer." : !d.title.trim() ? "Name the item." : "") },
        { q: "How many?", body: (d) => `<div class="stepper"><button type="button" data-step="-50" aria-label="50 fewer">−</button><input type="number" name="qty" value="${d.qty || 100}" min="1" aria-label="Quantity"><button type="button" data-step="50" aria-label="50 more">+</button></div><label class="field"><span>Unit</span><input type="text" name="unit" value="${esc(d.unit)}" placeholder="blankets, lb, kits"></label>`, mount: () => dlg.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => { const i = dlg.querySelector("[name=qty]"); i.value = Math.max(1, +i.value + +b.dataset.step); })), check: (d) => (+d.qty > 0 && d.unit.trim() ? "" : "Add a quantity and unit.") },
        { q: team ? "Which branch, and by when?" : "Where, and by when?", body: (d) => choices("place", S.branches, d.place) + `<label class="field"><span>${d.kind === "offer" ? "Available until" : "Needed by"}</span><input type="date" name="by" value="${d.by}"></label>` },
        ...(team ? [] : [{ q: "Is this a GIK (gift in kind)?", body: (d) => `<p class="tx2">${d.kind === "offer" ? "If yes, you sign a tax receipt for the receiver once they confirm delivery." : "If yes, the giver signs a tax receipt when the goods arrive. Other exchanges get a standard receipt."}</p>` + choices("gik", ["Yes", "No"], d.gik), check: (d) => (d.gik ? "" : "Pick yes or no.") }]),
        { q: "Check and post", body: (d) => `<dl class="kv" style="font-size:14px"><dt>Type</dt><dd>${team ? "Internal need" : d.kind === "need" ? "Need" : "Offer"}</dd><dt>Item</dt><dd>${esc(d.title)}</dd><dt>Quantity</dt><dd>${fmt(d.qty)} ${esc(d.unit)}</dd><dt>Where</dt><dd>${esc(d.place)}</dd><dt>By</dt><dd>${new Date(d.by + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</dd>${team ? "" : `<dt>GIK</dt><dd>${d.gik}</dd>`}</dl><p class="mu" style="font-size:12px">${team ? "Only your team sees this. You can publish it to the network later." : "Members nearby see it on the map right away."}</p>` },
      ],
      finish: (d) => {
        const by = new Date(d.by + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
        if (team) { S.channels[S.ui.chan].msgs.push({ who: ORG.user, text: "Posting an internal need.", card: { type: "ineed", item: d.title, qty: +d.qty, unit: d.unit, to: d.place, by, state: "open" } }); toast("Posted to your team."); if (S.route !== "team") go("#/team"); else render(); return; }
        const kind = d.kind;
        const id = (kind === "need" ? "N-" : "O-") + ++S.seq;
        const t = { id, kind, title: d.title, qty: +d.qty, unit: d.unit, place: d.place, by, gik: d.gik === "Yes", stage: 1, posted: "Today", fromStock: pre.fromStock };
        if (kind === "need") t.matches = [
          { id: "x", org: "Delta Relief Hub", city: "Memphis", qty: Math.round(t.qty * 0.8), mi: 570, ready: "In 3 days", gik: t.gik, price: 0, score: 84, why: ["Covers 80%", "Weekly truck to " + t.place] },
          { id: "y", org: "Brazos Grain Co.", city: "Houston", qty: t.qty, mi: 12, ready: "Tomorrow", gik: false, price: Math.round(t.qty * 0.9), score: 77, why: ["Full quantity", "Paid supply from the marketplace"] },
        ];
        else { t.requests = []; setTimeout(() => { t.requests.push({ id: "z", org: "Third Ward Community Kitchen", city: "Houston", qty: Math.round(t.qty / 2), mi: 6, note: "Found you through Match" }); S.inbox.unshift({ id: Date.now(), unread: true, text: `New request for your ${t.title.toLowerCase()}`, sub: "Third Ward Community Kitchen", when: "Just now", acts: [["open", "Open", id]] }); toast("New request for " + t.title); render(); }, 6000); }
        S.threads.unshift(t); S.deck = null;
        S.ui.view[id] = 1;
        toast(kind === "need" ? "Posted. 2 matches found." : "Posted. It's on the map.");
        go("#/s/" + id);
      },
    });
  }

  function whWizard(v, ctx = {}) {
    const W = {
      receive: () => { if (!S.incoming.length) return toast("Nothing incoming."); openWizard({ title: "Receive goods", done: "Shelve it", data: { ref: ctx.ref || S.incoming[0].ref, bin: "A2" }, steps: [
        { q: "Which shipment is at the dock?", body: (d) => choices("ref", S.incoming.map((i) => i.ref), d.ref) + `<p class="mu" style="font-size:12px">${S.incoming.map((i) => `${i.ref}: ${esc(i.item)}, ${i.status.toLowerCase()}`).join(" · ")}</p>` },
        { q: "How many did you count?", body: (d) => { const i = S.incoming.find((x) => x.ref === d.ref); return `<input type="number" name="qty" value="${d.qty ?? i.qty}" min="0" style="font:600 24px var(--mono);height:60px;text-align:center" aria-label="Counted"><p class="mono mu">Expected ${fmt(i.qty)} ${i.unit}</p>`; } },
        { q: "Which bin?", body: (d) => choices("bin", S.bins, d.bin) },
      ], finish: (d) => { const k = S.incoming.findIndex((i) => i.ref === d.ref), i = S.incoming[k]; addStock(i.item, i.unit, +d.qty, d.bin); S.incoming.splice(k, 1); const t = i.thread && thread(i.thread); if (t && t.stage < 5) { t.ship.arrived = t.ship.arrived || "Today"; t.ship.prog = 1; t.recv = { qty: +d.qty, cond: "Good" }; t.stage = 5; } markInbox("receiveNow", i.ref, "Received"); toast(`${fmt(d.qty)} ${i.unit} in ${d.bin}.${t ? ` ${t.id} moved to Receipt.` : ""}`); render(); } }); },
      pack: () => { const l = S.outgoing.filter((o) => o.status === "To pack"); if (!l.length) return toast("Nothing to pack."); openWizard({ title: "Pack order", done: "Mark packed", data: { ref: ctx.ref || l[0].ref }, steps: [
        { q: "Which order?", body: (d) => choices("ref", l.map((o) => o.ref), d.ref) + `<p class="mu" style="font-size:12px">${l.map((o) => `${o.ref}: ${fmt(o.qty)} ${o.unit} ${esc(o.item.toLowerCase())} → ${esc(o.to)}`).join(" · ")}</p>` },
        { q: "Pick, label, weigh", body: () => ["Picked the full quantity", "Labeled every carton with the order number", "Weighed and noted the total"].map((c, i) => `<label class="check" style="border-color:var(--line2)"><input type="checkbox" name="c${i}" style="accent-color:var(--te)"><span>${c}</span></label>`).join(""), check: (d) => (d.c0 && d.c1 && d.c2 ? "" : "Tick all three before packing.") },
      ], finish: (d) => { const o = S.outgoing.find((x) => x.ref === d.ref); o.status = "Packed"; const s = S.stock.find((x) => x.item === o.item); if (s) { s.on -= o.qty; s.res = Math.max(0, s.res - o.qty); } S.ui.whCol = "outgoing"; toast(`${o.ref} packed. Dispatch it when the truck arrives.`); render(); } }); },
      move: () => openWizard({ title: "Move stock", done: "Move", data: { item: S.stock[0].item, bin: "B1" }, steps: [
        { q: "What are you moving?", body: (d) => choices("item", S.stock.map((s) => s.item), d.item) },
        { q: "How many, and to which bin?", body: (d) => `<input type="number" name="qty" value="${d.qty || 100}" min="1" aria-label="Quantity">` + choices("bin", S.bins, d.bin) },
      ], finish: (d) => { const s = S.stock.find((x) => x.item === d.item); const q = Math.min(+d.qty, s.on); if (q >= s.on) s.bin = d.bin; else { s.on -= q; S.stock.push({ ...s, on: q, res: 0, bin: d.bin }); } toast(`Moved ${fmt(q)} to ${d.bin}.`); render(); } }),
      count: () => openWizard({ title: "Count stock", done: "Save count", data: { item: S.stock[ctx.k ?? 0].item }, steps: [
        { q: "What are you counting?", body: (d) => choices("item", S.stock.map((s) => s.item), d.item) },
        { q: "What's on the shelf?", body: (d) => { const s = S.stock.find((x) => x.item === d.item); return `<input type="number" name="qty" id="cq" value="${s.on}" min="0" style="font:600 24px var(--mono);height:60px;text-align:center" aria-label="Counted"><p class="mono" id="cv">System says ${fmt(s.on)}. Difference: 0</p>`; }, mount: (d) => { const s = S.stock.find((x) => x.item === d.item); $("#cq").addEventListener("input", (e) => { const df = +e.target.value - s.on; $("#cv").textContent = `System says ${fmt(s.on)}. Difference: ${df > 0 ? "+" : ""}${fmt(df)}`; $("#cv").style.color = df ? "var(--gik)" : ""; }); } },
      ], finish: (d) => { const s = S.stock.find((x) => x.item === d.item); const df = +d.qty - s.on; s.on = +d.qty; toast(df ? `Adjusted by ${df > 0 ? "+" : ""}${fmt(df)}.` : "Count matches."); render(); } }),
      list: () => openWizard({ title: "List stock", done: "Add to shelves", data: { bin: "B1" }, steps: [
        { q: "What came in?", body: (d) => `<label class="field"><span>Item</span><input type="text" name="item" value="${esc(d.item || "")}"></label><div class="row"><label class="field grow"><span>Quantity</span><input type="number" name="qty" min="1" value="${d.qty || ""}"></label><label class="field grow"><span>Unit</span><input type="text" name="unit" value="${esc(d.unit || "")}"></label></div>`, check: (d) => (d.item && +d.qty > 0 && d.unit ? "" : "Fill in item, quantity and unit.") },
        { q: "Which bin?", body: (d) => choices("bin", S.bins, d.bin) },
      ], finish: (d) => { addStock(d.item, d.unit, +d.qty, d.bin); S.ui.whCol = "stock"; toast(`${d.item} added.`); render(); } }),
    };
    W[v]();
  }
  function addStock(item, unit, qty, bin) { const s = S.stock.find((x) => x.item === item); if (s) s.on += qty; else S.stock.push({ item, unit, bin, on: qty, res: 0, reorder: Math.round(qty / 4) }); }
  function markInbox(act, v, label) { S.inbox.forEach((a) => { if (a.acts.some(([x, , y]) => x === act && String(y).startsWith(v))) { a.unread = false; a.done = label; } }); }

  /* ---------- Actions ---------- */
  /* Drag the map with the mouse (touch already scrolls natively). A drag never counts as a pin click. */
  (() => {
    let d = null;
    document.addEventListener("pointerdown", (e) => {
      const sc = e.target.closest(".mapscroll");
      if (!sc || e.pointerType !== "mouse" || e.button !== 0) return;
      d = { sc, x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false };
    });
    document.addEventListener("pointermove", (e) => {
      if (!d) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 5) return;
      if (!d.moved) { d.moved = true; d.sc.classList.add("dragging"); }
      e.preventDefault();
      d.sc.scrollLeft = d.l - dx; d.sc.scrollTop = d.t - dy;
    });
    const end = () => {
      if (d?.moved) {
        d.sc.classList.remove("dragging");
        const kill = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        addEventListener("click", kill, true);
        setTimeout(() => removeEventListener("click", kill, true), 0);
      }
      d = null;
    };
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
  })();
  const BOT_ADP = {
    steps: () => nextSteps().map(([, t, text]) => ({ text, href: `#/s/${t.id}` })),
    href: (t) => (t.place ? `#/s/${t.id}` : "#/map"),
    plan: "#/account", market: "#/market", post: "the orange + button at the bottom",
  };
  /* Assistant chat: answers from the prototype's own data, with links to the exact page. */
  const BOT = { open: false, typing: false, msgs: [{ who: "bot", html: "Hi Maria. Ask me about your needs, offers, shipments, stock or plan." }] };
  const SUGG = ["What needs my attention?", "What's in transit?", "Which stock is low?", "How do GIK tax receipts work?", "Find blankets"];
  function botReply(q) {
    const s = q.toLowerCase();
    const L = (href, text) => `<a href="${href}" data-botlink>${esc(text)}</a>`;
    const li = (arr) => `<ul>${arr.join("")}</ul>`;
    if (/attention|next|to ?do|waiting|today|pending|urgent/.test(s)) {
      const st = BOT_ADP.steps().slice(0, 4);
      return st.length ? `${st.length === 1 ? "One thing is" : st.length + " things are"} waiting on you:${li(st.map((x) => `<li>${L(x.href, x.text)}</li>`))}` : "Nothing is waiting on you right now.";
    }
    if (/transit|shipment|ship|truck|arriv|deliver|track|eta/.test(s)) {
      const t = S.threads.filter((x) => x.stage === 3 && x.place);
      return t.length ? `In transit now:${li(t.map((x) => `<li>${L(BOT_ADP.href(x), `${x.title} to ${x.place}`)}${x.ship?.eta ? `, due ${esc(x.ship.eta)}` : ""}</li>`))}` : "Nothing is in transit right now.";
    }
    if (/stock|low|warehouse|shelf|inventory|reorder/.test(s)) {
      const lo = S.stock.filter((x) => x.on - x.res < x.reorder);
      return (lo.length ? `Below reorder level in Houston central:${li(lo.map((x) => `<li>${esc(x.item)}: ${fmt(x.on - x.res)} ${esc(x.unit)} free, reorder at ${fmt(x.reorder)}</li>`))}` : "All stock is above its reorder level. ") + L("#/warehouse", "Open the warehouse");
    }
    if (/gik|tax|receipt|in.kind|irs|donat/.test(s)) {
      const g = S.threads.find((x) => x.gik && x.stage === 5 && x.place);
      return `For a gift in kind (GIK), the giver signs a tax receipt after you confirm what arrived. It lists the items, quantity and fair market value; the giver keeps it for their IRS filing.${g ? " " + L(BOT_ADP.href(g), `${g.title}: receipt waiting for a signature`) : ""}`;
    }
    if (/plan|subscription|cancel|billing|seat|invoice/.test(s)) return `Your plan covers Impact Matrix and Impact Volunteer and renews Jan 3, 2027. Add seats, pay for another organization or cancel in ${L(BOT_ADP.plan, "your account")}.`;
    if (/buy|supplier|market|quote|price|purchase/.test(s)) return `Paid goods are in ${L(BOT_ADP.market, "Supplies")}. Add items to the quote list to ask several suppliers at once.`;
    if (/how.*post|new need|new offer|post a|create/.test(s)) return `Use ${esc(BOT_ADP.post)}. Tick GIK if the goods are a gift in kind.`;
    const words = s.split(/[^a-z]+/).filter((w) => w.length > 3 && !/find|show|where|need|needs|offer|offers|have|with|near|from|what|about/.test(w));
    const hits = S.threads.filter((t) => words.some((w) => t.title.toLowerCase().includes(w.replace(/e?s$/, ""))));
    if (hits.length) return `I found ${hits.length === 1 ? "this" : "these"}:${li(hits.slice(0, 5).map((t) => `<li>${L(BOT_ADP.href(t), `${t.kind === "need" ? "Need" : "Offer"}: ${t.title}, ${t.place || t.city}`)}</li>`))}`;
    if (words.length) return `Nothing matches “${esc(words.join(" "))}” in needs or offers. You can post it as a need.`;
    return "I can answer questions about your needs, offers, shipments, stock and plan. Try a suggestion below.";
  }
  function drawBot(focus) {
    const el = $("#bot");
    el.hidden = !BOT.open;
    document.querySelectorAll("[data-act=botOpen]").forEach((b) => b.setAttribute("aria-expanded", BOT.open));
    if (!BOT.open) return;
    el.innerHTML = `<header class="bot-h"><div><b>Assistant</b><span class="mu">Uses your needs, offers, stock and plan</span></div><button class="iconbtn" data-act="botClose" aria-label="Close chat">&times;</button></header>
      <div class="bot-log" role="log" aria-live="polite">${BOT.msgs.map((m) => `<div class="bm from-${m.who}">${m.html}</div>`).join("")}${BOT.typing ? '<div class="bm from-bot typing" aria-label="Assistant is typing"><i></i><i></i><i></i></div>' : ""}</div>
      <div class="bot-sugg">${SUGG.map((q) => `<button type="button" data-act="botAsk" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <form class="bot-f" data-bot><input name="q" placeholder="Ask about needs, shipments, stock…" aria-label="Message" autocomplete="off"><button class="btn p sm" type="submit">Send</button></form>`;
    const log = el.querySelector(".bot-log"); log.scrollTop = log.scrollHeight;
    if (focus) el.querySelector("input").focus();
  }
  function botAsk(q) {
    if (BOT.typing) return;
    BOT.msgs.push({ who: "me", html: esc(q) }); BOT.typing = true; drawBot();
    setTimeout(() => { BOT.typing = false; BOT.msgs.push({ who: "bot", html: botReply(q) }); drawBot(true); }, 650);
  }
  document.addEventListener("submit", (e) => {
    if (!e.target.matches("[data-bot]")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const q = e.target.q.value.trim(); if (q) botAsk(q);
  }, true);
  document.addEventListener("click", (e) => { if (e.target.closest("[data-botlink]") && innerWidth <= 760) { BOT.open = false; drawBot(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && BOT.open && !document.querySelector("dialog[open]")) { BOT.open = false; drawBot(); document.querySelector("[data-act=botOpen]")?.focus(); } });
  const zl = () => S.ui.zoom ?? (innerWidth <= 760 ? 1.8 : 1);
  function zoomMap(d) {
    const sc = $(".mapscroll"); if (!sc) return;
    const z0 = zl(); let z = Math.min(4, Math.max(1, z0 * d)); if (z < 1.05) z = 1;
    if (z === z0) return;
    const cx = (sc.scrollLeft + sc.clientWidth / 2) / sc.scrollWidth, cy = (sc.scrollTop + sc.clientHeight / 2) / sc.scrollHeight;
    S.ui.zoom = z; sc.style.setProperty("--z", z);
    sc.scrollLeft = cx * sc.scrollWidth - sc.clientWidth / 2; sc.scrollTop = cy * sc.scrollHeight - sc.clientHeight / 2;
    const [zi, zo] = document.querySelectorAll(".zoom button"); zi.disabled = z >= 4; zo.disabled = z <= 1;
  }
  const A = {
    zoomIn: () => zoomMap(1.4),
    botOpen: () => { BOT.open = !BOT.open; drawBot(true); },
    botClose: () => { BOT.open = false; drawBot(); },
    botAsk: (d) => botAsk(d.q),
    zoomOut: () => zoomMap(1 / 1.4),
    post: () => postWizard(),
    layer: (d) => { S.ui.layers[d.v] = !S.ui.layers[d.v]; render(); },
    mview: () => { S.ui.mview = S.ui.mview === "list" ? "map" : "list"; render(); },
    panel: () => { S.ui.panelOpen = !S.ui.panelOpen; render(); },
    goWh: () => go("#/warehouse"),
    open: (d) => go("#/s/" + d.id),
    peek: (d) => {
      const o = S.others.find((x) => x.id === d.id);
      openWizard({ title: o.kind === "offer" ? "Request to claim" : "Offer to fill", done: o.kind === "offer" ? "Send request" : "Send offer", data: { qty: o.qty }, steps: [
        { q: `${esc(o.title)}`, body: () => `<div class="row">${kindTag(o.kind, o.gik)}</div><dl class="kv"><dt>From</dt><dd>${esc(o.org)}</dd><dt>Where</dt><dd>${o.city}</dd><dt>Quantity</dt><dd>${fmt(o.qty)} ${o.unit}</dd></dl><label class="field"><span>How many ${o.kind === "offer" ? "do you want" : "can you give"}?</span><input type="number" name="qty" min="1" max="${o.qty}" value="${o.qty}"></label>${o.id === "P-300" ? '<p class="mu" style="font-size:12px">Reserves bar soap in Houston central and adds a packing order.</p>' : ""}` },
      ], finish: (fd) => claim(o, +fd.qty) });
    },
    sview: (d) => { S.ui.view[d.id] = +d.v; drawOverlay(); $(".story-b")?.scrollTo(0, 0); $("#st-h")?.focus(); },
    closeStory: (d, e) => { if (e.target.dataset.self) go("#/map"); },
    accept: (d) => { acceptMatch(d.id, d.m); drawOverlay(); },
    approve: (d) => { approveReq(d.id, d.r); drawOverlay(); },
    demoReq: (d) => { thread(d.id).requests.push({ id: "q", org: "Port Arthur Shelter", city: "Beaumont", qty: 90, mi: 90, note: "Roofs damaged in last week's storm" }); drawOverlay(); },
    arrive: (d) => { const t = thread(d.id); t.ship.prog = 1; t.ship.arrived = "Today"; t.stage = 4; S.ui.view[t.id] = 4; const i = S.incoming.find((x) => x.thread === t.id); if (i) { i.status = "At the dock"; delete i.eta; } toast("Arrived. Count it next."); drawOverlay(); },
    theyConfirm: (d) => { const t = thread(d.id); t.recv = { qty: t.match.qty, cond: "Good" }; t.stage = 5; S.ui.view[t.id] = 5; drawOverlay(); },
    step: (d) => { const i = $("#rq"); i.value = Math.max(0, +i.value + +d.v); },
    cond: (d, e) => { $("#rc").value = d.v; e.target.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === e.target)); },
    remind: (d) => { toast(`Reminder sent to ${thread(d.id).match.org}.`); markInbox("remind", d.id, "Reminder sent"); if (S.route === "inbox") render(); },
    signs: (d) => { thread(d.id).receipt.signed = true; toast("Giver signed the tax receipt."); drawOverlay(); },
    closeT: (d) => { const t = thread(d.id); t.stage = 6; S.ui.view[t.id] = 5; toast("Filed and closed."); drawOverlay(); },
    pdf: () => toast("PDF download is not part of the prototype."),
    repost: (d) => { const t = thread(d.id); postWizard({ kind: t.kind, title: t.title, qty: t.qty, unit: t.unit, place: t.place, gik: t.gik }); },
    msg: (d) => toast(`Message to ${d.v} is not part of the prototype.`),
    skip: () => { S.deckHist.push(S.deckI); S.deckI++; render(); },
    undo: () => { if (!S.deckHist.length) return; const h = S.deckHist.pop(); if (h.undo) h.undo(); S.deckI = h.i ?? h; render(); },
    deckAccept: () => {
      const c = S.deck[S.deckI];
      S.deckI++;
      if (c.kind === "need") { acceptMatch(c.t, c.m); S.deck = S.deck.filter((x, k) => k < S.deckI || x.t !== c.t); go("#/s/" + c.t); }
      else if (c.kind === "stock") { claim(S.others.find((o) => o.id === c.other), 1000); }
      else { toast("Offer sent to Capital Area Flood Desk."); render(); }
    },
    acceptBest: (d, e) => { const t = thread(d.id); acceptMatch(d.id, t.matches[0].id); markInbox("acceptBest", d.id, "Accepted · book shipment next"); S.inbox.find((a) => a.id == d.ib).acts = [["open", "Book shipment", d.id]]; delete S.inbox.find((a) => a.id == d.ib).done; render(); },
    approveReq: (d) => { const [id, r] = d.id.split(":"); approveReq(id, r); const a = S.inbox.find((x) => x.id == d.ib); a.unread = false; a.acts = [["open", "Book shipment", id]]; render(); },
    receiveNow: (d) => whWizard("receive", { ref: d.id }),
    goTeam: (d) => { S.ui.chan = d.id; go("#/team"); },
    goAccount: () => go("#/account"),
    readAll: () => { S.inbox.forEach((a) => (a.unread = false)); render(); },
    wz: (d) => whWizard(d.v, { ref: d.ref, k: d.k != null ? +d.k : undefined }),
    whCol: (d) => { S.ui.whCol = d.v; render(); },
    dispatch: (d) => { const o = S.outgoing[+d.k]; o.status = "Dispatched"; const t = o.thread && thread(o.thread); if (t && t.stage === 2) { t.ship = { mode: "Receiver picks up", ref: "SH-" + (7800 + S.seq++), eta: "In 2 days", prog: 0.1 }; t.stage = 3; } toast(`${o.ref} dispatched.${t ? ` ${t.id} is on the way.` : ""}`); render(); },
    needFrom: (d) => { const s = S.stock[+d.k]; postWizard({ kind: "need", title: s.item, qty: s.reorder * 2 - s.on, unit: s.unit }); },
    offerFrom: (d) => { const s = S.stock[+d.k]; postWizard({ kind: "offer", title: s.item, qty: s.on - s.res - s.reorder, unit: s.unit, fromStock: s.item }); },
    basket: (d) => { if (S.basket[d.id]) delete S.basket[d.id]; else S.basket[d.id] = S.products.find((p) => p.id === d.id).moq * 2; render(); },
    requestQuotes: () => { const to = $("#bqto").value; Object.entries(S.basket).forEach(([id, q]) => { const p = S.products.find((x) => x.id === id); const qt = { item: p.item, sup: p.sup, city: p.city, qty: q, unit: p.per + "s", to, price: 0 }; S.quotes.push(qt); setTimeout(() => { qt.price = Math.round(q * p.price * 0.95); S.inbox.unshift({ id: Date.now() + Math.random(), unread: true, text: `${p.sup} quoted ${usd(qt.price)} for ${p.item.toLowerCase()}`, sub: `${fmt(q)} to ${to}`, when: "Just now", acts: [["goMarket", "View quote", ""]] }); toast(`Quote from ${p.sup}.`); render(); }, 2500 + Math.random() * 2000); }); S.basket = {}; toast("Quotes requested."); render(); },
    goMarket: () => go("#/market"),
    acceptQuote: (d) => { const q = S.quotes[+d.k]; const id = "N-" + ++S.seq; S.threads.unshift({ id, kind: "need", title: q.item, qty: q.qty, unit: q.unit, place: q.to, by: "Dec 24", gik: false, stage: 2, posted: "Today", match: { org: q.sup, city: q.city, qty: q.qty, mi: 20, price: q.price } }); q.thread = id; toast("Quote accepted. Book the shipment."); go("#/s/" + id); },
    sell: () => openWizard({ title: "Sell something", done: "Publish listing", data: {}, steps: [{ q: "What are you selling?", body: () => `<label class="field"><span>Item</span><input type="text" name="item"></label><div class="row"><label class="field grow"><span>Price</span><input type="text" name="price" placeholder="$3 / piece"></label><label class="field grow"><span>Minimum order</span><input type="number" name="moq" value="50"></label></div>`, check: (d) => (d.item && d.price ? "" : "Add item and price.") }], finish: (d) => { S.products.unshift({ id: "L-" + Date.now(), item: d.item, sup: ORG.name + " (you)", city: "Houston", price: d.price.replace(/[^0-9.]/g, "") || 0, per: "unit", moq: +d.moq || 1, lead: "2 days" }); toast("Listing published."); render(); } }),
    chan: (d) => { S.ui.chan = d.v; S.channels[d.v].unread = 0; if (S.route !== "team") go("#/team"); else render(); },
    metric: (d) => { S.ui.metric = d.v; render(); },
    approveTransfer: (d) => { const c = S.channels[S.ui.chan].msgs[+d.k].card; const ref = "OUT-" + (550 + S.outgoing.length); S.outgoing.push({ ref, item: c.item, unit: c.unit, qty: c.qty, to: c.to + " branch (internal)", status: "To pack" }); const s = S.stock.find((x) => x.item === c.item); if (s) s.res += c.qty; c.state = "Approved"; c.out = ref; S.channels["stock-moves"].msgs.push({ who: ORG.user, text: `Approved ${fmt(c.qty)} ${c.unit} to ${c.to}. Packing order ${ref}.` }); toast(`${ref} added to the warehouse packing list.`); render(); },
    declineTransfer: (d) => { S.channels[S.ui.chan].msgs[+d.k].card.state = "Declined"; render(); },
    fillInternal: (d) => { const c = S.channels[S.ui.chan].msgs[+d.k].card; const ref = "OUT-" + (550 + S.outgoing.length); S.outgoing.push({ ref, item: c.item, unit: c.unit, qty: c.qty, to: c.to + " branch (internal)", status: "To pack" }); c.state = "Filling from stock"; c.link = "#/warehouse"; c.linkText = `${ref} in the warehouse`; toast("Packing order created."); render(); },
    publishNeed: (d) => { const c = S.channels[S.ui.chan].msgs[+d.k].card; c.state = "Published"; const id = "N-" + ++S.seq; S.threads.unshift({ id, kind: "need", title: c.item, qty: c.qty, unit: c.unit, place: c.to, by: c.by, gik: false, stage: 1, posted: "Today", matches: [{ id: "x", org: "Delta Relief Hub", city: "Memphis", qty: c.qty, mi: 400, ready: "In 3 days", gik: true, price: 0, score: 81, why: ["Full quantity", "Free"] }] }); c.link = "#/s/" + id; c.linkText = `Public need ${id}`; S.deck = null; toast("Published to the network."); render(); },
    keepPlan: () => { S.plan.canceled = false; toast("Your plan renews on Jan 3, 2027."); render(); },
    cancel: () => openWizard({ title: "Cancel subscription", done: "Cancel subscription", danger: true, data: {}, steps: [
      { q: "Why are you leaving?", body: (d) => choices("why", ["Too expensive", "Missing a feature", "Project ended", "Other"], d.why) + '<p class="mu" style="font-size:12px">Optional.</p>' },
      { q: "What stops on Jan 3, 2027", body: () => `<ul class="why"><li>Impact Matrix and Impact Volunteer for all 5 people</li><li>Ninth Ward Youth Collective's plan, which you pay for</li><li>Open needs and offers are hidden from the map</li></ul><p class="tx2">You can export your data for 90 days after that.</p>` },
      { q: "Cancel the plan?", body: () => `<p class="tx2">You keep full access until Jan 3, 2027. You can undo this until then.</p>` },
    ], finish: () => { S.plan.canceled = true; toast("Canceled. Access continues until Jan 3, 2027."); render(); } }),
    allot: () => openWizard({ title: "Pay for another organization", done: "Send invitation", data: { seats: "3" }, steps: [
      { q: "Which organization?", body: (d) => `<p class="tx2">They keep their own account; you pay for it.</p><label class="field"><span>Organization name</span><input type="text" name="name" value="${esc(d.name || "")}"></label><label class="field"><span>Their admin's email</span><input type="email" name="email" value="${esc(d.email || "")}"></label>`, check: (d) => (d.name && /.+@.+\..+/.test(d.email || "") ? "" : "Add a name and a valid email.") },
      { q: "How many seats?", body: (d) => choices("seats", ["3", "5", "10"], d.seats) },
    ], finish: (d) => { S.allotted.push({ name: d.name, admin: d.email, seats: d.seats, status: "Invite sent" }); toast(`Invitation sent to ${d.email}.`); render(); } }),
    na: () => toast("Not part of the prototype."),
  };
  function acceptMatch(id, mid) { const t = thread(id); const m = t.matches.find((x) => x.id === mid); t.match = m; t.stage = 2; S.ui.view[id] = 2; if (m.gik) { t.gik = true; t.receipt = { signed: false }; } toast(`Accepted ${m.org}. Book the shipment next.`); }
  function approveReq(id, rid) { const t = thread(id); const r = t.requests.find((x) => x.id === rid); t.match = r; t.stage = 2; S.ui.view[id] = 2; if (t.fromStock) S.outgoing.push({ ref: "OUT-" + (550 + S.outgoing.length), item: t.fromStock, unit: t.unit, qty: r.qty, to: r.org, status: "To pack", thread: t.id }); toast(`Approved ${r.org}.${t.fromStock ? " Packing order added." : ""}`); }
  function claim(o, qty) {
    const id = (o.kind === "offer" ? "N-" : "O-") + ++S.seq;
    const t = { id, kind: o.kind === "offer" ? "need" : "offer", title: o.title, qty, unit: o.unit, place: "Houston", by: "Dec 30", gik: o.gik, stage: 2, posted: "Today", match: { org: o.org, city: o.city, qty, mi: 90 } };
    if (o.gik) t.receipt = { signed: false };
    S.threads.unshift(t); S.others = S.others.filter((x) => x.id !== o.id); S.deck = null;
    if (o.id === "P-300") { const s = S.stock.find((x) => x.item === "Bar soap"); s.res += qty; S.outgoing.push({ ref: "OUT-" + (550 + S.outgoing.length), item: "Bar soap", unit: "bars", qty, to: o.org, status: "To pack", thread: id }); }
    S.ui.view[id] = 2;
    toast(`${o.org} accepted. Book the shipment next.`);
    go("#/s/" + id);
  }

  /* ---------- Events ---------- */
  function toast(m) { const el = document.createElement("div"); el.className = "toast"; el.textContent = m; $("#toasts").append(el); setTimeout(() => el.remove(), 3800); }
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || !A[el.dataset.act] || el.closest("dialog")) return;
    if (el.dataset.act === "closeStory" && e.target !== el) return;
    e.preventDefault();
    A[el.dataset.act]({ ...el.dataset }, e);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-act]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    if (S.route === "s" && !dlg.open) { const t = thread(S.param); if (!t) return; const v = S.ui.view[t.id] ?? Math.min(t.stage, 5); if (e.key === "Escape") go("#/map"); if (e.key === "ArrowRight" && v < Math.min(t.stage, 5) && !e.target.matches("input")) A.sview({ id: t.id, v: v + 1 }); if (e.key === "ArrowLeft" && v > 0 && !e.target.matches("input")) A.sview({ id: t.id, v: v - 1 }); }
  });
  document.addEventListener("input", (e) => { if (e.target.dataset.bq) S.basket[e.target.dataset.bq] = +e.target.value; });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-form]");
    if (!f) return;
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(f));
    const t = f.dataset.id && thread(f.dataset.id);
    if (f.dataset.form === "ship") { t.ship = { mode: fd.mode, ref: "SH-" + (7800 + S.seq++), eta: "Dec 18", prog: 0.15 }; t.stage = 3; S.ui.view[t.id] = 3; if (t.kind === "need") S.incoming.push({ ref: t.ship.ref, item: t.title, unit: t.unit, qty: t.match.qty, from: t.match.org, status: "On the way", eta: "Dec 18", thread: t.id }); toast(`Booked ${t.ship.ref}.${t.kind === "need" ? " It's in warehouse incoming." : ""}`); drawOverlay(); }
    if (f.dataset.form === "recv") { t.recv = { qty: +fd.qty, cond: fd.cond }; t.stage = 5; S.ui.view[t.id] = 5; const k = S.incoming.findIndex((i) => i.thread === t.id); if (fd.stock) { addStock(t.title, t.unit, +fd.qty, "A2"); if (k > -1) S.incoming.splice(k, 1); } markInbox("receiveNow", t.ship.ref, "Received"); toast("Receipt confirmed."); drawOverlay(); }
    if (f.dataset.form === "sign") { t.receipt = { signed: true }; t.stage = 6; S.ui.view[t.id] = 5; toast("Tax receipt signed and sent."); drawOverlay(); }
    if (f.dataset.form === "chat") { if (!fd.msg.trim()) return; S.channels[S.ui.chan].msgs.push({ who: ORG.user, text: fd.msg }); render(); const l = $("#log"); l.scrollTop = l.scrollHeight; $('[data-form="chat"] input').focus(); }
  });

  /* ---------- Router ---------- */
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  function parse() { const p = (location.hash.slice(2) || "map").split("/"); S.route = V[p[0]] ? p[0] : "map"; S.param = p[1]; }
  function drawOverlay() { $("#overlay").innerHTML = S.route === "s" ? story(S.param) : ""; }
  function render() {
    parse();
    shell();
    const html = V[S.route]();
    if (S.route !== "s" || !$("#main .mapstage")) { $("#main").innerHTML = html; setTimeout(() => { const sc = $(".mapscroll"); if (sc) { sc.scrollLeft = sc.scrollWidth * +sc.dataset.fx - sc.clientWidth / 2; sc.scrollTop = (sc.scrollHeight - sc.clientHeight) / 2; } }, 0); }
    drawOverlay();
    const names = { map: "Network map", s: thread(S.param)?.title, match: "Match", inbox: "Inbox", warehouse: "Warehouse", market: "Supplies", team: "Team", account: "Account" };
    document.title = `${names[S.route] || "Impact Matrix"} | Impact Matrix`;
    if (S.route === "team") { const l = $("#log"); if (l) l.scrollTop = l.scrollHeight; }
  }
  function navigate() {
    const prev = S.route;
    const done = () => { const sc = $(".mapscroll"); if (sc) { sc.scrollLeft = sc.scrollWidth * +sc.dataset.fx - sc.clientWidth / 2; sc.scrollTop = (sc.scrollHeight - sc.clientHeight) / 2; } if (S.route === "s") $("#st-h")?.focus(); else { window.scrollTo(0, 0); ($("#main h1") || $("#main")).setAttribute("tabindex", "-1"); ($("#main h1") || $("#main")).focus({ preventScroll: true }); } };
    if (!document.startViewTransition || prev === undefined) { render(); done(); return; }
    let ran = false;
    const run = () => { if (!ran) { ran = true; render(); } };
    const vt = document.startViewTransition(run);
    vt.ready.catch(() => {});
    vt.updateCallbackDone.catch(() => {});
    vt.finished.catch(() => {}).finally(done);
    setTimeout(() => { if (!ran) { vt.skipTransition(); run(); done(); } }, 250);
  }
  window.addEventListener("hashchange", navigate);
  window.addEventListener("resize", () => shell());
  render();
})();
