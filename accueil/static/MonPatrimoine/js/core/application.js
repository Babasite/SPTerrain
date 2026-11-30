// V34 : confirmation des remplacements de valeurs déjà renseignées.
function replacement34(oldValue, newValue, fields, label) {
  const changes = fields.filter(
    (k) =>
      oldValue?.[k] != null &&
      oldValue[k] !== "" &&
      oldValue[k] !== newValue[k],
  );
  if (!changes.length) return true;
  const fmt = (v) => (v == null || v === "" ? "—" : String(v));
  return confirm(
    label +
      "\n" +
      changes
        .map((k) => k + " : " + fmt(oldValue[k]) + " → " + fmt(newValue[k]))
        .join("\n") +
      "\nVoulez-vous vraiment remplacer la valeur existante ?",
  );
}
function syncReplacement34(owner, oldValue, newValue, fields, label, slot) {
  const changes = fields.filter(
    (k) =>
      oldValue?.[k] != null &&
      oldValue[k] !== "" &&
      oldValue[k] !== newValue[k],
  );
  if (!changes.length) {
    if (owner.refused34) delete owner.refused34[slot];
    return true;
  }
  const signature = JSON.stringify(
    changes.map((k) => [k, oldValue[k], newValue[k]]),
  );
  if (owner.refused34?.[slot] === signature) return false;
  if (replacement34(oldValue, newValue, fields, label)) {
    if (owner.refused34) delete owner.refused34[slot];
    return true;
  }
  (owner.refused34 ??= {})[slot] = signature;
  return false;
}
const readNumber = (el) => (el.value.trim() === "" ? null : Number(el.value));
const initial = {
  assets: [],
  debt: null,
  pea: null,
  history: [],
    goal: null,
  lifeObjective: {
    birth: null,
    lifeAge: 101,
    children: null,
    inheritance: null,
  },
  income: [
    { name: "Dividendes", value: null },
    { name: "SCPI / Immobilier", value: null },
    { name: "Staking / Crypto", value: null },
  ],
  tasks: [],
};
const demoMode = sessionStorage.getItem("mon-patrimoine-demo-mode") === "1";
const key = demoMode ? "mon-patrimoine-v8-demo" : "mon-patrimoine-v7";
let data;
try {
  data = JSON.parse(localStorage.getItem(key)) || structuredClone(initial);
} catch {
  data = structuredClone(initial);
}

data.lifeObjective = {
  ...initial.lifeObjective,
  ...data.lifeObjective,
};
if (demoMode && !data.lifeObjective.birth) {
  data.lifeObjective.birth = "1982-02-23";
}

const $ = (id) => document.getElementById(id),
  eur = (n) =>
    n == null || !Number.isFinite(n)
      ? "—"
      : new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: "EUR",
          maximumFractionDigits: 0,
        }).format(n === 0 ? 0 : n),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    ),
  sum = (a, k) => a.reduce((s, x) => s + Number(x[k]), 0),
  colors = ["#3985ef", "#ffad32", "#a76bf1", "#ffc13c", "#54c9aa", "#94a3b8"];
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    alert(
      "Sauvegarde locale indisponible. Utilise Exporter pour conserver tes données.",
    );
  }
}
function render() {
  const etfs = data.assets.filter((a) => a.type === "ETF"),
    et = sum(etfs, "value");
  $("etfTotal").textContent = eur(et);
  function table(a, isETF = false) {
    return `<table><thead><tr><th>${isETF ? "ETF" : "Actif"}</th><th>Valeur</th>${isETF ? "<th>Poids</th>" : ""}<th>Gain (%)</th></tr></thead><tbody>${a
      .map((x, i) => {
        let g = x.cost ? (x.value / x.cost - 1) * 100 : null;
        return `<tr><td><i class="marker" style="background:${colors[i % colors.length]}"></i>${esc(x.name)}</td><td>${eur(x.value)}</td>${isETF ? `<td>${et ? ((x.value / et) * 100).toFixed(1) : 0} %</td>` : ""}<td><span class="badge ${g >= 0 ? "positive" : "negative"}">${g === null ? "—" : (g >= 0 ? "+" : "") + g.toFixed(1) + " %"}</span></td></tr>`;
      })
      .join("")}</tbody></table>`;
  }
  $("etfTable").innerHTML = table(etfs, true);
  $("assetTable").innerHTML =
    table(data.assets.filter((a) => a.type !== "ETF")) +
    (data.debt
      ? `<div class="line"><span>Dettes</span><b>${eur(data.debt)}</b></div>`
      : "");
  $("detailBody").innerHTML =
    $("etfTable").innerHTML + $("assetTable").innerHTML;
}

const types = [
  "ETF",
  "Actions",
  "Crypto",
  "Immobilier",
  "Liquidités",
  "Autres",
];
function assetRow(a = { name: "", type: "ETF", value: null, cost: null }) {
  const row = document.createElement("div");
  row.className = "editrow";
  row.innerHTML = `<input aria-label="Nom" required value="${esc(a.name)}" placeholder="Nom"><select aria-label="Catégorie">${types.map((t) => `<option ${t === a.type ? "selected" : ""}>${t}</option>`).join("")}</select><input aria-label="Valeur actuelle" type="number" min="0" step="0.01" required placeholder="À renseigner" value="${a.value ?? ""}"><input aria-label="Coût investi" type="number" min="0" step="0.01" required placeholder="À renseigner" value="${a.cost ?? ""}"><button type="button">×</button>`;
  row.lastElementChild.onclick = () => row.remove();
  $("assetFields").append(row);
}
$("edit").onclick = () => {
  $("fields").innerHTML =
    `<div class="editgroup"><h3>Actifs</h3><small>Nom · Catégorie · Valeur actuelle · Coût investi</small><div id="assetFields"></div><button type="button" id="addAsset">+ Ajouter un actif</button></div><label>Dettes restantes (€)<input id="debt" type="number" min="0" step="0.01" placeholder="À renseigner" value="${data.debt ?? ""}"></label><label>Objectif de patrimoine net (€)<input id="goal" type="number" min="1" placeholder="À renseigner" value="${data.goal ?? ""}"></label><div class="editgroup"><h3>Historique du patrimoine net</h3><small>Valeurs successives en euros, séparées par des points-virgules.</small><input id="hist" value="${data.history.join("; ")}"></div><div class="editgroup"><h3>Revenus annuels</h3>${data.income.map((x, i) => `<label>${esc(x.name)}<input class="incomeInput" type="number" min="0" step="0.01" placeholder="À renseigner" value="${x.value ?? ""}"></label>`).join("")}</div>`;
  data.assets.forEach(assetRow);
  $("addAsset").onclick = () => assetRow();
  $("editor").showModal();
};
$("cancel").onclick = () => $("editor").close();
$("editForm").onsubmit = (e) => {
  e.preventDefault();
  const history = $("hist").value.trim()
    ? $("hist")
        .value.split(";")
        .map((x) =>
          x.trim() === "" ? NaN : Number(x.trim().replace(",", ".")),
        )
    : [];
  if (history.some((x) => !Number.isFinite(x))) {
    alert("Historique invalide.");
    return;
  }
  data.assets = [...$("assetFields").children].map((r) => {
    const [n, t, v, c] = r.querySelectorAll("input,select");
    return {
      ...(data.assets.find((a) => a.name === n.value && a.type === t.value) ||
        {}),
      name: n.value,
      type: t.value,
      value: readNumber(v),
      cost: readNumber(c),
    };
  });
  data.debt = readNumber($("debt"));
  data.goal = readNumber($("goal"));
  data.history = history;
  document
    .querySelectorAll(".incomeInput")
    .forEach((x, i) => (data.income[i].value = readNumber(x)));
  save();
  render();
  $("editor").close();
};
$("export").onclick = () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "patrimoine.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
render();

$("date").innerHTML =
  `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18m-14 4h3m4 0h3m-10 3h3"/></svg> Aujourd’hui · ` +
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date());
const icons = {
  Actions: '<path d="M2 17l6-6 4 3 8-9m-5 0h5v5"/>',
  Crypto:
    '<path d="M8 3v18m4-18v3m0 12v3M5 6h9a4 4 0 010 8H5m3 0h7a4 4 0 010 8H5" transform="translate(0 -1) scale(.95)"/>',
  Immobilier: '<path d="M2 11l10-9 10 9M5 9v12h5v-7h5v7h5V9"/>',
  Liquidités:
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 10c0 4 18 4 18 0M3 15c0 4 18 4 18 0"/>',
  Autres: '<circle cx="12" cy="12" r="8"/>',
};
function icon(t) {
  return `<i class="asset-icon"><svg viewBox="0 0 24 24" fill="none" stroke="${t === "Crypto" ? "#ffbd35" : t === "Immobilier" ? "#ffd080" : "#dce5ef"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[t]}</svg></i>`;
}
const oldEdit = $("edit").onclick;
$("edit").onclick = () => {
  oldEdit();
  $("fields").insertAdjacentHTML(
    "beforeend",
    `<label>Valeur du PEA (€)<input id="peaValue" type="number" min="0" value="${data.pea ?? ""}" placeholder="À renseigner"></label>`,
  );
};
const oldSubmit = $("editForm").onsubmit;
$("editForm").onsubmit = (e) => {
  const v = $("peaValue").value;
  data.pea = v === "" ? undefined : Number(v);
  oldSubmit(e);
};
render();
// V6 — revenus réellement encaissés, hors double comptage.
const rentDefaults = {
  reference: null,
  months: null,
  inflation: null,
  margin: null,
  flows: null,
  etf: null,
  scpi: null,
  other: null,
  tax: null,
  reserve: null,
  included: false,
  wanted: null,
  targets: {
    ETF: null,
    Actions: null,
    Crypto: null,
    Immobilier: null,
    Liquidités: null,
    Autres: null,
  },
};
data.rent = { ...rentDefaults, ...data.rent };
function rentCalc(r, net) {
  const gross = r.etf + r.scpi + r.other,
    income = gross - r.tax,
    available = Math.max(0, income + r.reserve),
    target = Math.max(
      0,
      r.reference *
        Math.pow(1 + (r.inflation + r.margin) / 100, r.months / 12) +
        r.flows,
    ),
    wealth = net + (r.included ? 0 : income + r.reserve),
    gap = wealth - target;
  return {
    gross,
    income,
    available,
    target,
    wealth,
    gap,
    salary: Math.min(available, Math.max(0, gap)),
    deficit: Math.max(0, -gap),
  };
}
const row = (n, v) => `<div class="line"><span>${n}</span><b>${v}</b></div>`;
$("details").onclick = () => $("detailDialog").showModal();
document.querySelectorAll('nav a[href="#etf"],nav a[href="#assets"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      $("details").click();
    }),
);
const rentEdit = $("edit").onclick;
$("edit").onclick = () => {
  rentEdit();
  const labels = {
    reference: "Capital de départ (€)",
    months: "Mois écoulés depuis le départ",
    inflation: "Inflation annuelle (%)",
    margin: "Marge annuelle supplémentaire (%)",
    flows: "Apports externes cumulés revalorisés (€)",
    etf: "Dividendes ETF encaissés ce mois (€)",
    scpi: "SCPI / loyers encaissés ce mois (€)",
    other: "Autres revenus encaissés (€)",
    tax: "Impôts et frais non déjà déduits (€)",
    reserve: "Réserve de rente antérieure disponible (€)",
    wanted: "Salaire mensuel souhaité (€)",
  };
  $("fields").insertAdjacentHTML(
    "beforeend",
    `<div class="editgroup"><h3>Ma rente patrimoniale</h3><p>Indiquer les revenus bruts encaissés. La réserve antérieure exclut les revenus du mois. Les apports sont hors revenus réinvestis.</p>${Object.entries(
      labels,
    )
      .map(
        ([k, l]) =>
          `<label>${l}<input id="rent_${k}" type="number" step="any" min="${k === "inflation" ? -99 : k === "flows" ? -1e12 : 0}" placeholder="À renseigner" value="${data.rent[k] ?? ""}"></label>`,
      )
      .join(
        "",
      )}<label><input id="rent_included" type="checkbox" ${data.rent.included ? "checked" : ""}> Le patrimoine net saisi inclut déjà les revenus nets du mois et la réserve de rente</label><h3>Allocation cible (%)</h3>${types.map((t, i) => `<label>${t}<input id="target_${i}" type="number" min="0" max="100" step="any" placeholder="À renseigner" value="${data.rent.targets[t] ?? ""}"></label>`).join("")}</div>`,
  );
};
const rentSubmit = $("editForm").onsubmit;
$("editForm").onsubmit = (e) => {
  e.preventDefault();
  const targets = Object.fromEntries(
    types.map((t, i) => [t, readNumber($("target_" + i))]),
  );
  if (
    Object.values(targets).some((v) => v !== null) &&
    Math.abs(Object.values(targets).reduce((a, b) => a + b, 0) - 100) > 0.001
  ) {
    alert("Les allocations cibles doivent totaliser 100 %.");
    return;
  }
  for (const k of Object.keys(rentDefaults)) {
    if (k === "targets") data.rent.targets = targets;
    else if (k === "included") data.rent.included = $("rent_included").checked;
    else data.rent[k] = readNumber($("rent_" + k));
  }
  rentSubmit(e);
};
render();

// V8 : structure visuelle permanente, données réelles uniquement.
const pictos = {
  wallet: '<path d="M20 8V5L5 8m-2 2V7l14-5 3 5M3 9h18v12H3zM21 13h-6v4h6"/>',
  shield: '<path d="M12 2 21 6v7c0 4-4 7-9 9-5-2-9-5-9-9V6z"/>',
  target:
    '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 10-10m-5 0h5v5"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M7 6h10v4H7zM8 14h1m6 0h1m-8 4h1m6 0h1"/>',
  coins: icons.Liquidités,
  bars: '<path d="M3 21V13h4v8zm7 0V8h4v13zm7 0V3h4v18z" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
};
const pic = (name, color = "") =>
  `<svg class="ui-icon" style="${color ? "color:" + color : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pictos[name]}</svg>`;
for (const [sel, name, color] of [
  ["#rent h2", "wallet", "#42dda0"],
  ["#allocation h2", "bars", ""],
  ['nav a[href="#rent"]', "wallet", ""],
  ['nav a[href="#simulation"]', "calc", ""],
  ["#details", "bars", ""],
  ["#export", "wallet", ""],
])
  document
    .querySelector(sel)
    .insertAdjacentHTML("afterbegin", pic(name, color));
const v8Edit = $("edit").onclick;
$("edit").onclick = () => {
  v8Edit();
  $("fields").insertAdjacentHTML(
    "beforeend",
    `<div class="editgroup"><h3>Objectifs complémentaires</h3><label>Objectif PEA (€)<input id="peaGoal" type="number" min="1" value="${data.peaGoal ?? ""}"></label><label>Objectif de revenus annuels (€)<input id="incomeGoal" type="number" min="1" value="${data.incomeGoal ?? ""}"></label></div>`,
  );
};
const v8Submit = $("editForm").onsubmit;
$("editForm").onsubmit = (e) => {
  data.peaGoal = readNumber($("peaGoal"));
  data.incomeGoal = readNumber($("incomeGoal"));
  v8Submit(e);
};
render();

// V9 : finition visuelle et état de la rente.
// V10 : stratégie et historique des deux séries, sans inventer les cibles passées.
pictos.house = icons.Immobilier;
pictos.pyramid = '<path d="M12 2 23 22H1zM5 15h14M8 9h8"/>';
/**
 * Retourne le taux d'inflation annuel de référence.
 * Le résultat est exprimé en pourcentage.
 * Une donnée absente ou invalide retourne null.
 */
function getAnnualInflation() {
  const inflation = data.strategy?.inflation;

  if (
    typeof inflation !== "number" ||
    !Number.isFinite(inflation) ||
    inflation <= -100
  ) {
    return null;
  }

  return inflation;
}
const strategy = document.createElement("dialog");
strategy.id = "strategyDialog";
strategy.innerHTML =
  '<h2>Ma stratégie patrimoniale</h2><button type="button" id="closeStrategy">Fermer</button><label for="strategyInflation">Inflation annuelle actuelle (%)<input id="strategyInflation" type="number" step="any" placeholder="À renseigner"></label><label for="strategyWanted">Rente souhaitée (€)<input id="strategyWanted" type="number" min="0" step="any" placeholder="À renseigner"></label><div class="strategy-layout"><svg class="strategy-pyramid" viewBox="0 0 720 620" role="img" aria-label="Pyramide patrimoniale : 5 % actifs alternatifs, 5 % crypto, 80 % immobilier et bourse, 10 % sécurité"><defs><clipPath id="strategyTriangle"><path d="M360 10 L710 610 H10 Z"/></clipPath></defs><g clip-path="url(#strategyTriangle)"><rect width="720" height="198" fill="#24503f"/><rect y="198" width="720" height="116" fill="#33796b"/><rect y="314" width="720" height="174" fill="#bad9cb"/><rect y="488" width="720" height="132" fill="#e9ddbc"/><path d="M0 198H720 M0 314H720 M0 488H720" stroke="#f0f5f3" stroke-width="2.5"/></g><path d="M360 10 L710 610 H10 Z" fill="none" stroke="#f0f5f3" stroke-width="2.5"/><g text-anchor="middle" font-family="system-ui,sans-serif" fill="#fff"><text x="360" y="103" font-size="26" font-weight="700">5 %</text><text x="360" y="128" font-size="18" font-weight="600">Actifs</text><text x="360" y="150" font-size="18" font-weight="600">alternatifs</text><text x="360" y="178" font-size="14">Or · Argent · Private equity</text><text x="360" y="233" font-size="28" font-weight="700">5 %</text><text x="360" y="264" font-size="22" font-weight="600">Crypto</text><text x="360" y="289" font-size="16">BTC · ETH</text></g><g text-anchor="middle" font-family="system-ui,sans-serif" fill="#173b30"><text x="360" y="354" font-size="32" font-weight="700">80 %</text><path d="M360 370 V464" stroke="#789f90"/><text x="250" y="397" font-size="23" font-weight="700">Immobilier</text><text x="250" y="423" font-size="16">Résidence principale</text><text x="250" y="446" font-size="16">Locatif · SCPI</text><text x="470" y="397" font-size="23" font-weight="700">Bourse</text><text x="470" y="423" font-size="16">ETF · Actions</text><text x="470" y="446" font-size="16">PEA · CTO · AV</text><text x="360" y="530" font-size="32" font-weight="700">10 %</text><text x="360" y="562" font-size="24" font-weight="700">Matelas de sécurité</text><text x="360" y="588" font-size="17">Livret A · LDDS · LEP</text></g></svg></div>';
document.body.append(strategy);
const strategyInflationInput = strategy.querySelector("#strategyInflation");

const strategyWantedInput = strategy.querySelector("#strategyWanted");
strategyWantedInput.addEventListener("change", () => {
  const wanted =
    strategyWantedInput.value.trim() === ""
      ? null
      : strategyWantedInput.valueAsNumber;
  if (
    strategyWantedInput.validity.badInput ||
    (wanted !== null && (!Number.isFinite(wanted) || wanted < 0))
  ) {
    alert("Renseigner une rente souhaitée positive ou nulle.");
    strategyWantedInput.value = data.strategy?.wanted ?? "";
    return;
  }
  data.strategy ??= {};
  data.strategy.wanted = wanted;
  save();
  render();
});
const closeStrategyButton = strategy.querySelector("#closeStrategy");

// Fermer la rubrique Stratégie.
closeStrategyButton.onclick = () => {
  strategy.close();
};

// Enregistrer le taux d'inflation après modification.
strategyInflationInput.addEventListener("change", () => {
  const rawValue = strategyInflationInput.value.trim();

  const inflation =
    rawValue === "" ? null : strategyInflationInput.valueAsNumber;

  if (
    strategyInflationInput.validity.badInput ||
    (inflation !== null && (!Number.isFinite(inflation) || inflation <= -100))
  ) {
    alert(
      "Le taux d'inflation doit être un nombre " +
        "strictement supérieur à -100 %.",
    );

    strategyInflationInput.value = getAnnualInflation() ?? "";

    return;
  }

  // Conserver les autres paramètres éventuels de stratégie.
  data.strategy ??= {};
  data.strategy.inflation = inflation;

  // Utiliser le système de sauvegarde existant.
  save();
  render();
});
const link = document.createElement("a");
link.href = "#strategie";
link.innerHTML = pic("pyramid") + " Ma stratégie";
link.onclick = (e) => {
  e.preventDefault();

  // Récupérer le taux enregistré, sans valeur par défaut.
  strategyInflationInput.value = getAnnualInflation() ?? "";

  strategyWantedInput.value = data.strategy?.wanted ?? "";
  strategy.showModal();
};
document.querySelector("nav").children[0].after(link);
const edit10 = $("edit").onclick;
$("edit").onclick = () => {
  edit10();
  $("fields").insertAdjacentHTML(
    "beforeend",
    `<div class="editgroup"><h3>Historique du capital à préserver</h3><small>Valeurs mensuelles en euros, de la plus ancienne à la plus récente, séparées par des points-virgules. Laisser vide si inconnu.</small><input id="targetHistory" value="${esc((data.targetHistory || []).join("; "))}"></div>`,
  );
};
const submit10 = $("editForm").onsubmit;
$("editForm").onsubmit = (e) => {
  e.preventDefault();
  const s = $("targetHistory").value.trim(),
    h = s
      ? s
          .split(";")
          .map((x) => (x.trim() ? Number(x.trim().replace(",", ".")) : NaN))
      : [];
  if (h.some((x) => !Number.isFinite(x) || x < 0)) {
    alert("Historique du capital cible invalide.");
    return;
  }
  data.targetHistory = h;
  submit10(e);
};
window.addEventListener("resize", () => render());
