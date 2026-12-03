(function (root) {
  "use strict";
  const valid = (v) => typeof v === "number" && Number.isFinite(v);
  const monthOK = (m) =>
    typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
  function currentNet(d) {
    const n = (
      root.finance15 ||
      (typeof require === "function" ? require("../finance/capital.js") : null)
    ).totals(d).net;
    return n === null ? null : Math.round(n * 100) / 100;
  }
  function points(d) {
    const legacy = Array.isArray(d.history) ? d.history : [],
      targets = Array.isArray(d.targetHistory) ? d.targetHistory : [];
    const linked = (d.v22?.series || []).filter((s) =>
      d.assets?.some((a) => a.id30 === s.assetId30),
    );
    const months = [
      ...new Set(linked.flatMap((s) => (s.rows || []).map((r) => r.month))),
    ]
      .filter(monthOK)
      .sort();
    const complete = months.map((month) => {
      const rows = linked.map((s) => s.rows.find((r) => r.month === month));
      return {
        month,
        value:
          linked.length === d.assets?.length &&
          new Set(linked.map((s) => s.assetId30)).size === linked.length &&
          linked.length &&
          rows.every((r) => valid(r?.value))
            ? Math.round(rows.reduce((a, r) => a + r.value, 0) * 100) / 100
            : null,
      };
    });
    // Legacy values have no dates. Only associate dates when all totals match the detailed records.
    const matched =
      legacy.length > 0 &&
      legacy.length === complete.length &&
      legacy.every((v, i) => valid(v) && v === complete[i].value);
    const map = new Map();
    const undated = [];
    if (matched)
      legacy.forEach((value, i) =>
        map.set(complete[i].month, {
          month: complete[i].month,
          value,
          target: valid(targets[i]) ? targets[i] : null,
        }),
      );
    else
      legacy.forEach((value, i) => {
        if (valid(value))
          undated.push({
            month: null,
            label: "N° " + (i + 1),
            value,
            target:
              targets.length === legacy.length && valid(targets[i])
                ? targets[i]
                : null,
          });
      });
    // Detailed valuations are gross, not net: never silently treat them as net when no legacy total exists.
    for (const p of Object.values(d.historyMonthly || {}))
      if (monthOK(p?.month) && valid(p.value))
        map.set(p.month, { ...p, target: valid(p.target) ? p.target : null });
    for (const [m, p] of map) {
      const closed = d.v14?.months?.[m];
      // Preserve explicitly recorded targets and closed months; calculate missing targets using the same policy as the rent module.
      if (!valid(p.target) && closed?.closed && valid(closed.target))
        p.target = closed.target;
      if (!valid(p.target)) {
        const calc = root.finance15?.target(d.v14?.policy, m, d.v14?.flows);
        if (valid(calc)) p.target = calc;
      }
    }
    return [
      ...undated,
      ...[...map.values()].sort((a, b) => a.month.localeCompare(b.month)),
    ];
  }
  function record(d, m, value, target) {
    if (!monthOK(m) || !valid(value)) return false;
    (d.historyMonthly ??= {})[m] = {
      month: m,
      value,
      target: valid(target) ? target : null,
    };
    return true;
  }
  // Date commune de lecture : dernière valorisation utilisée par les cartes.
  function dashboardDate(d) {
    return (
      (d.assets || [])
        .map((a) => a.updated)
        .filter(
          (x) =>
            typeof x === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(x) &&
            Number.isFinite(Date.parse(x)) &&
            new Date(x).toISOString().slice(0, 10) === x,
        )
        .sort()
        .at(-1) || null
    );
  }
  const localDate = () => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  };
  let todayMode = false;
  function asOf(d, date) {
    const assets = (d.assets || []).flatMap((a) => {
      const rows = [...(a.snapshots89 || []), a]
        .filter(
          (r) =>
            typeof r.updated === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(r.updated) &&
            r.updated <= date,
        )
        .sort((a, b) => a.updated.localeCompare(b.updated));
      return rows.length ? [rows.at(-1)] : [];
    });
    return { ...d, assets };
  }
  function view(d) {
    return todayMode ? asOf(d, localDate()) : d;
  }
  function reference(d) {
    return todayMode ? localDate() : dashboardDate(d);
  }
  function label(d) {
    const date = reference(d),
      today = localDate();
    return {
      text: !date
        ? "Date non renseignée"
        : date === today
          ? "Situation du jour"
          : (date > today ? "Projection au " : "Situation au ") +
            date.split("-").reverse().join("/"),
      color:
        date > today ? "#ffbd55" : date === today ? "#42dda0" : "var(--muted)",
    };
  }
  function selectToday(value) {
    todayMode = value;
  }
  function received12(d, date) {
    if (!date) return null;
    const end = date.slice(0, 7),
      index = (m) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7));
    const rows = (d.v22?.series || [])
      .flatMap((s) => s.rows || [])
      .filter(
        (r) =>
          monthOK(r.month) &&
          index(r.month) > index(end) - 12 &&
          index(r.month) <= index(end) &&
          !r.opening,
      );
    return rows.length && rows.every((r) => valid(r.income) && r.income >= 0)
      ? rows.reduce((sum, r) => sum + r.income, 0)
      : null;
  }
  // Monthly readings use the same dated placement snapshots as the dashboard.
  function evolution(d, date, selected, patrimonial, finance) {
    if (!date) return [];
    const [year, month, day] = date.split("-").map(Number);
    return Array.from({ length: 13 }, (_, i) => {
      const m = new Date(Date.UTC(year, month - 1 + i - 12, 1));
      const last = new Date(
        Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0),
      ).getUTCDate();
      m.setUTCDate(Math.min(day, last));
      const at = m.toISOString().slice(0, 10),
        source = i === 12 ? selected : asOf(d, at);
      if (!source.assets.length)
        return { date: at, net: null, capital: null, salary: null };
      // No dated debt ledger exists. Do not backdate a nonzero current debt.
      const net = i === 12 || d.debt === 0 ? finance.totals(source).net : null;
      return {
        date: at,
        net,
        capital: patrimonial.getCapitalToPreserve(source),
        salary: patrimonial.getAvailableRent(source).total,
      };
    });
  }
  root.patrimoineHistory = {
    points,
    record,
    currentNet,
    dashboardDate,
    received12,
    asOf,
    view,
    reference,
    label,
    selectToday,
    evolution,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = root.patrimoineHistory;
    return;
  }
  const fmt = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  });
  const localMonth = () => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
  };
  function drawEvolution(rows) {
    const series = [
      { key: "net", name: "Patrimoine net", color: "#f1f5f9", dash: "" },
      {
        key: "capital",
        name: "Capital à préserver",
        color: "#75aaff",
        dash: "7 4",
      },
      { key: "salary", name: "Excédent disponible", color: "#42dda0", dash: "" },
    ];
    const signed = (v) => (v > 0 ? "+" : "") + eur(v);
    const color = (v) => (v < 0 ? "#ff7777" : v > 0 ? "#42dda0" : "#f1f5f9");
    const legend = document.querySelector("#history .chart-key");
    legend.innerHTML = series
      .map((s) => {
        const a = rows[0]?.[s.key],
          b = rows.at(-1)?.[s.key],
          delta = valid(a) && valid(b) ? b - a : null;
        const change = valid(delta)
          ? signed(delta) +
            (a > 0
              ? " (" +
                (delta > 0 ? "+" : "") +
                ((100 * delta) / a).toLocaleString("fr-FR", {
                  maximumFractionDigits: 1,
                }) +
                " %)"
              : "")
          : "—";
        return `<span style="color:${s.key === "salary" ? color(b) : s.color}">${s.dash ? "┄" : "━"} ${s.name} : ${change}</span>`;
      })
      .join("");
    legend.style.flexWrap = "wrap";
    const note = document.querySelector("#history > small");
    note.textContent =
      "Dernières valorisations connues · objectifs actuels · variations M−12 / M+0";
    if (rows.some((r) => !valid(r.net)) && data.debt !== 0)
      note.textContent += " · dettes historiques non disponibles";
    const values = rows
      .flatMap((r) => series.map((s) => r[s.key]))
      .filter(valid);
    if (!values.length) {
      $("chart").textContent = "Historique indisponible";
      return;
    }
    const lo = Math.min(0, ...values),
      hi = Math.max(1, ...values),
      pad = (hi - lo) * 0.05;
    const min = lo - pad,
      max = hi + pad,
      W = 760,
      H = 220,
      L = 82,
      R = 16,
      T = 10,
      B = 28;
    const x = (i) => L + (i * (W - L - R)) / 12,
      y = (v) => T + ((max - v) / (max - min)) * (H - T - B);
    const zero = y(0),
      stop = (100 * zero) / H;
    const grid = Array.from({ length: 5 }, (_, i) => {
      const v = min + ((max - min) * i) / 4;
      return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#34465a"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${eur(v)}</text>`;
    }).join("");
    const lines = series
      .map((s) =>
        rows
          .map((r, i) => {
            const v = r[s.key],
              prev = rows[i - 1]?.[s.key];
            if (!valid(v)) return "";
            const stroke =
              s.key === "salary" ? "url(#historySalaryGradient)" : s.color;
            const path =
              i && valid(prev)
                ? `<path d="M ${x(i - 1)} ${y(prev)} H ${x(i)} V ${y(v)}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="${s.dash}"/>`
                : "";
            return (
              path +
              `<circle cx="${x(i)}" cy="${y(v)}" r="2.5" fill="${s.key === "salary" ? color(v) : s.color}"><title>${s.name} · ${r.date.split("-").reverse().join("/")} : ${eur(v)}</title></circle>`
            );
          })
          .join(""),
      )
      .join("");
    $("chart").innerHTML =
      `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution patrimoniale sur douze mois" style="font-size:12px;fill:#aebed0"><defs><linearGradient id="historySalaryGradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="${stop}%" stop-color="#42dda0"/><stop offset="${stop}%" stop-color="#ff7777"/></linearGradient></defs>${grid}<line x1="${L}" x2="${W - R}" y1="${zero}" y2="${zero}" stroke="#8291a3"/>${lines}${rows.map((r, i) => `<text x="${x(i)}" y="${H - 7}" text-anchor="middle">${i === 12 ? "M+0" : "M−" + (12 - i)}</text>`).join("")}</svg>`;
  }
    // Simulation temporaire du patrimoine net.
  let objectiveSimulatedNet = null;
  // Tableau de bord : indicateurs et cartes de rente validés.
  const prior = render;
  render = function () {
    prior();
    const selected = view(data),
      referenceDate = reference(data),
      totals = root.finance15.totals(selected);

          // Mon objectif : consommation intégrale du patrimoine.
    const objectiveMonthly = document.getElementById("objectiveMonthly");
    const objectiveYears = document.getElementById("objectiveYears");

    if (objectiveMonthly && objectiveYears) {
      const objective = data.lifeObjective;
      const birth = new Date((objective?.birth ?? "") + "T00:00:00");
      const today = referenceDate
        ? new Date(referenceDate + "T00:00:00")
        : new Date();

      objectiveMonthly.textContent = "—";
      objectiveYears.textContent = "—";

      if (
        !isNaN(birth.getTime()) &&
        birth <= today
      ) {
        let ageMonths =
  (today.getFullYear() - birth.getFullYear()) * 12 +
  today.getMonth() - birth.getMonth();

if (today.getDate() < birth.getDate()) {
  ageMonths--;
}

const months = Math.max(
  0,
  (objective.lifeAge ?? 101) * 12 - ageMonths
);

const years = Math.floor(months / 12);

objectiveYears.textContent = `${years} ans`;

const objectiveNet = objectiveSimulatedNet ?? totals.net;

if (months > 0 && Number.isFinite(objectiveNet)) {
  objectiveMonthly.textContent =
    eur(Math.max(0, objectiveNet) / months) + "/mois";
}
      }
    }
    const dateLabel = $("rentReference"),
      info = label(data);
    dateLabel.textContent = info.text;
    dateLabel.style.color = info.color;
    const icons = [
      `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5z" fill="currentColor" stroke="none"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/></svg>`,
      `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V13h4v8zm7 0V8h4v13zm7 0V3h4v18z" fill="currentColor" stroke="none"/></svg>`,
      `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 10c0 4 18 4 18 0M3 15c0 4 18 4 18 0"/></svg>`,
      `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 18 7-7 4 3 8-9m-6 0h6v6"/></svg>`,
    ];
    const kpis = [
      ["Patrimoine net", totals.net, "Actifs − dettes", icons[0]],
      ["Matelas de sécurité", totals.cash, "Solde actuel", icons[2]],
      [
        "Plus-value latente",
        totals.gain,
        "Gains / pertes non réalisés",
        icons[3],
      ],
      [
        "Revenus encaissés",
        received12(selected, referenceDate),
        "12 derniers mois · bruts",
        pic("coins", "#b77cff"),
      ],
    ];
    $("kpis").innerHTML = kpis
      .map(
        ([n, v, sub, icon], i) =>
          `<div class="kpi"><span class="kpi-icon icon-${[0, 2, 3, 2][i]}">${icon}</span><div><small>${n}</small><strong style="${i === 2 && valid(v) ? "color:" + (v > 0 ? "#42dda0" : v < 0 ? "#ff7777" : "inherit") : ""}">${i === 2 && v > 0 ? "+" : ""}${eur(v)}</strong><small>${sub}</small></div></div>`,
      )
      .join("");
    $("rentCards").innerHTML = [
      ["Excédent disponible", "coins", "#42dda0"],
      ["Capital à préserver", "shield", "#488fff"],
      ["Réinvestir ou compenser", "coins", "#ffbd55"],
      [`Rente i
    <span class="rente-tooltip" tabindex="0"
          aria-label="Explication de la rente i">ⓘ
        <span class="rente-tooltip-text">
            Rente « intelligente » : voici le salaire
            que l'on peut se verser <u>ce mois-ci</u>
            raisonnablement ! 🥳
            (Attention, anticipez que le mois prochain,
            la rente peut tomber à 0 si les prévisions
            sont sombres. 🤷‍♂️)
        </span>
    </span>`, "coins", "#C084FC"],
    ]
      .map(
        ([n, i, c]) =>
          `<div class="rentCard"><small>${pic(i, c)} ${n}</small><strong>—</strong><small></small></div>`,
      )
      .join("");
    const cards = $("rentCards").children;
    const availableRent =
      globalThis.mpPatrimonial.getAvailableRent(selected).total;
    const salaryCard = cards[0].querySelector("strong");
    salaryCard.textContent = eur(availableRent);
    salaryCard.classList.remove("positive", "negative");
    salaryCard.style.color =
      availableRent < 0 ? "#ff7777" : availableRent > 0 ? "#42dda0" : "inherit";
    cards[0].lastElementChild.textContent = "Somme des écarts aux objectifs";
    const preservedCapital =
      globalThis.mpPatrimonial.getCapitalToPreserve(selected);
    cards[1].querySelector("strong").textContent = eur(preservedCapital);
    cards[1].lastElementChild.textContent = "Hors matelas de sécurité";
    const adjustment =
      globalThis.mpPatrimonial.getReinvestOrCompensate(selected);
    const merged = cards[2];
    merged.firstElementChild.innerHTML =
      pic("coins", "#ffbd55") + " Réinvestir ou compenser";
    const amount = merged.querySelector("strong");
    amount.textContent = eur(adjustment);
    amount.classList.remove("positive", "negative");
    amount.style.color =
      adjustment < 0 ? "#ff7777" : adjustment > 0 ? "#42dda0" : "inherit";
    merged.lastElementChild.textContent =
      "Écarts aux objectifs − rente souhaitée";
      const advisedRent = root.mpCalculateAdvisedRent?.();
const monthlyCard = cards[3];
const monthlyAmount = monthlyCard.querySelector("strong");

monthlyAmount.textContent = valid(advisedRent)
  ? Math.floor(advisedRent).toLocaleString("fr-FR") + " €/mois"
  : "—";

monthlyAmount.style.color = !valid(advisedRent)
  ? "inherit"
  : advisedRent > 0
    ? "#9622d4"
    : "#ff7777";

monthlyCard.lastElementChild.textContent = !valid(advisedRent)
  ? "Projection indisponible"
  : advisedRent === 0 && availableRent <= 0
    ? "Suspendue · capital à reconstituer"
    : "Maximum estimé sur 12 mois";
    $("rent").dataset.state = !valid(availableRent)
      ? "empty"
      : availableRent < 0
        ? "deficit"
        : availableRent > 0
          ? "surplus"
          : "caution";
    const assets = data.assets,
      complete = assets.every((a) => valid(a.value) && a.value >= 0),
      gross = complete ? assets.reduce((n, a) => n + a.value, 0) : null;
    const performanceColors = [
      "#3B82F6",
      "#F59E0B",
      "#A855F7",
      "#FFEB3B",
      "#2DD4BF",
      "#EC4899",
    ];
    const names = {
      ETF: "ETF",
      Actions: "Autres actions",
      Crypto: "Crypto",
      Immobilier: "SCPI / Immobilier",
      Liquidités: "Matelas de sécurité",
      Autres: "Alternatifs",
    };
    const date = assets
      .map((a) => a.actualRateDate)
      .filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .at(-1);
    const fmt = (r) =>
      r === null
        ? "—"
        : (r > 0 ? "+" : "") +
          r.toLocaleString("fr-FR", {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
          }) +
          " %";
    const rateHtml = (r) =>
      `<span style="color:${r.rate > 0 ? "#42dda0" : r.rate < 0 ? "#ff7777" : "inherit"}">${fmt(r.rate)}${r.rate !== null && r.partial ? " *" : ""}</span>`;
    let offset = 0;
    const slices = types.map((t, i) => {
      const group = assets.filter((a) => a.type === t),
        share =
          gross > 0
            ? (group.reduce((n, a) => n + a.value, 0) / gross) * 100
            : 0;
      const start = offset;
      offset += share;
      return {
        t,
        i,
        share,
        start,
        summary: root.finance28.annualSummary(group, date),
      };
    });
    const arcs = slices
      .filter((x) => x.share > 0)
      .map(
        (x) =>
          `<circle cx="80" cy="80" r="61" fill="none" stroke="${performanceColors[x.i]}" stroke-width="30" pathLength="100" stroke-dasharray="${x.share} ${100 - x.share}" stroke-dashoffset="${-x.start}" transform="rotate(-90 80 80)"/>`,
      )
      .join("");
    const labels = slices
      .filter((x) => x.share >= 5)
      .map((x) => {
        const angle = ((x.start + x.share / 2) * Math.PI) / 50 - Math.PI / 2;
        return `<text x="${80 + 61 * Math.cos(angle)}" y="${80 + 61 * Math.sin(angle)}" fill="#101824" font-size="9" font-weight="bold" text-anchor="middle" dominant-baseline="central">${x.share.toFixed(1)}%</text>`;
      })
      .join("");
    $("donut").innerHTML =
      `<svg viewBox="0 0 160 160" style="width:100%;max-width:165px;display:block;margin:auto" role="img" aria-label="Répartition des actifs bruts"><circle cx="80" cy="80" r="61" fill="none" stroke="#293749" stroke-width="30"/>${arcs}${labels}<text x="80" y="77" text-anchor="middle" fill="currentColor" font-size="13">${eur(gross)}</text><text x="80" y="91" text-anchor="middle" fill="currentColor" font-size="9">Actifs bruts</text></svg>`;
    $("legend").innerHTML =
      '<div class="allocHead"><span>Actif</span><span>Performance</span></div>' +
      slices
        .map(
          (x) =>
            `<div class="legend-row"><span><i class="dot" style="background:${performanceColors[x.i]}"></i>${names[x.t]}${gross > 0 ? " · " + x.share.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %" : ""}</span>${rateHtml(x.summary)}</div>`,
        )
        .join("") +
      `<small>12 mois au ${esc(date || "—")} · * moyenne partielle</small><div class="legend-row"><span>Globale</span>${rateHtml(root.finance28.annualSummary(assets, date))}</div>`;
    drawEvolution(
      evolution(
        data,
        referenceDate,
        selected,
        root.mpPatrimonial,
        root.finance15,
      ),
    );
  };
  root.recordPatrimoineClosure = function (m, v) {
    if (
      !valid(v.capital) ||
      !valid(v.withdrawn) ||
      v.withdrawn < 0 ||
      v.withdrawn > v.capital
    )
      return;
    const net = Math.round((v.capital - v.withdrawn) * 100) / 100;
    record(data, m, net, v.target);
  };
  const edit = $("edit").onclick;
  $("edit").onclick = function () {
    edit();
    const box = document.createElement("div");
    box.className = "editgroup";
    box.innerHTML =
      '<h3>Valorisation mensuelle datée</h3><label>Mois<input type="month" id="histMonthFix"></label><label>Patrimoine net (€)<input type="number" step="0.01" id="histValueFix"></label><label>Capital à préserver (€), facultatif<input type="number" step="0.01" min="0" id="histTargetFix"></label><button type="button" id="histSaveFix">Enregistrer la valorisation</button><button type="button" id="histDeleteFix">Supprimer la valorisation datée</button><small>Enregistrement indépendant du formulaire principal, à partir des données déjà sauvegardées.</small>';
    $("fields").append(box);
    const m = $("histMonthFix"),
      v = $("histValueFix"),
      t = $("histTargetFix");
    m.value = localMonth();
    function load() {
      const p = points(data).find((x) => x.month === m.value);
      v.value =
        p?.value ?? (m.value === localMonth() ? (currentNet(data) ?? "") : "");
      t.value = p?.target ?? "";
    }
    m.onchange = load;
    load();
    $("histSaveFix").onclick = () => {
      if (
        !m.value ||
        v.value === "" ||
        !v.checkValidity() ||
        !t.checkValidity()
      )
        return alert("Valorisation invalide.");
      if (
        points(data).some((x) => x.month === m.value) &&
        !confirm("Remplacer la valorisation de ce mois ?")
      )
        return;
      record(
        data,
        m.value,
        Number(v.value),
        t.value === "" ? null : Number(t.value),
      );
      save();
      render();
      alert("Valorisation enregistrée.");
    };
    $("histDeleteFix").onclick = () => {
      if (!data.historyMonthly?.[m.value])
        return alert("Aucune valorisation manuelle à supprimer pour ce mois.");
      if (confirm("Supprimer cette valorisation ?")) {
        delete data.historyMonthly[m.value];
        save();
        render();
        load();
      }
    };
  };
  // Boutons de simulation Mon objectif.
  const simulateButton = $("objectiveSimulate");
  const resetButton = $("objectiveReset");
  const simulationLabel = $("objectiveSimulationLabel");

  simulateButton.onclick = () => {
    const input = prompt(
      "Patrimoine net à simuler (€) :",
      objectiveSimulatedNet ?? 500000
    );

    if (input === null) return;

    const amount = Number(
      input.replace(/\s/g, "").replace(",", ".")
    );

    if (input.trim() === "" || !Number.isFinite(amount) || amount < 0) {
      alert("Merci de saisir un montant valide.");
      return;
    }

    objectiveSimulatedNet = amount;

    simulationLabel.textContent = "Simulation : " + eur(amount);
    simulationLabel.hidden = false;
    resetButton.hidden = false;
    simulateButton.textContent = "Modifier";

    render();
  };

  resetButton.onclick = () => {
    objectiveSimulatedNet = null;

    simulationLabel.hidden = true;
    resetButton.hidden = true;
    simulateButton.textContent = "Tester un patrimoine net";

    render();
  };

  render();
})(globalThis);
