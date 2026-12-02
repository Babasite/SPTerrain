(() => {
  const s = (data.v16 ??= {
    events: [],
    radar: [],
    fees: [],
    goals: [],
    documents: [],
  });
  const d = document.createElement("dialog");
  d.id = "workspace16";
  document.body.append(d);
  const q = (x) => d.querySelector(x),
    E = esc,
    money = eur,
    num = (x) => (x === "" ? null : Number(x)),
    today = () => new Date().toISOString().slice(0, 10),
    uid = () => crypto.randomUUID?.() || String(Date.now() + Math.random());
  const saveAll = () => {
    save();
    render();
  };
  const input = (l, k, t = "text", v = "") =>
    `<label>${l}<input name="${k}" type="${t}" ${t === "number" ? 'step="any"' : ""} value="${E(v ?? "")}"></label>`;
  const table = (heads, rows) =>
    `<table><thead><tr>${heads.map((x) => `<th>${E(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  function show(title, body) {
    d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close16">Fermer</button></div>${body}`;
    q("#close16").onclick = () => d.close();
    if (!d.open) d.showModal();
  }
  function form(body, label = "Enregistrer") {
    return `<form>${body}<button>${label}</button></form>`;
  }
  function bind(fn) {
    q("form").onsubmit = (e) => {
      e.preventDefault();
      fn(Object.fromEntries(new FormData(e.target)));
    };
  }
  function nav(label, fn) {
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = label;
    a.onclick = (e) => {
      e.preventDefault();
      fn();
    };
    document.querySelector("nav").append(a);
  }
  const link = (u) => {
    try {
      const x = new URL(u);
      return x.protocol === "https:" && !x.username && !x.password
        ? `<a href="${E(x.href)}" target="_blank" rel="noopener noreferrer">↗ Ouvrir</a>`
        : "";
    } catch {
      return "";
    }
  };
  function registry(title, key, fields, display) {
    const ui = globalThis.mpSection?.(null, "close16");
    const d = ui?.root || document.getElementById("workspace16");
    const q = (x) => d.querySelector(x);
    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close16">Fermer</button></div>${body}`;
        q("#close16").onclick = () => d.close();
        if (!d.open) d.showModal();
      });
    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });
    const list = s[key];
    show(
      title,
      (key === "documents"
        ? "<p>Les liens et chemins sont sauvegardés, mais pas les fichiers référencés. Utiliser Documents locaux pour joindre un fichier.</p>"
        : "") +
        `<button id="new16">Ajouter</button>` +
        table(
          [...fields.map((f) => f[0]), "Actions"],
          list.map((x) => [
            ...display(x),
            `<button data-edit="${x.id}">Modifier</button><button data-del="${x.id}">Supprimer</button>`,
          ]),
        ),
    );
    function edit(x = { id: uid() }) {
      show(
        title,
        form(fields.map(([l, k, t]) => input(l, k, t, x[k])).join("")),
      );
      bind((v) => {
        if (!v[fields[0][1]].trim()) return alert("Nom requis");
        for (const [, k, t] of fields)
          if (t === "number") {
            v[k] = num(v[k]);
            if (v[k] !== null && (!Number.isFinite(v[k]) || v[k] < 0))
              return alert("Montant invalide");
          }
        s[key] = list.filter((y) => y.id !== x.id).concat({ ...x, ...v });
        saveAll();
        globalThis.mpWithSection(ui?.root, () =>
          registry(title, key, fields, display),
        );
      });
    }
    q("#new16").onclick = () => edit();
    d.querySelectorAll("[data-edit]").forEach(
      (b) =>
        (b.onclick = () => edit(list.find((x) => x.id === b.dataset.edit))),
    );
    d.querySelectorAll("[data-del]").forEach(
      (b) =>
        (b.onclick = () => {
          if (confirm("Supprimer cette entrée ?")) {
            s[key] = list.filter((x) => x.id !== b.dataset.del);
            saveAll();
            globalThis.mpWithSection(ui?.root, () =>
              registry(title, key, fields, display),
            );
          }
        }),
    );
  }
  const events = () =>
    registry(
      "Calendrier patrimonial",
      "events",
      [
        ["Événement", "name"],
        ["Date", "date", "date"],
        ["Montant prévu (€)", "expected", "number"],
        ["Montant reçu (€)", "received", "number"],
        ["Lien HTTPS", "url"],
      ],
      (x) => [
        E(x.name),
        E(x.date),
        money(x.expected),
        money(x.received),
        link(x.url),
      ],
    );
  const fees = () =>
    registry(
      "Frais et fiscalité",
      "fees",
      [
        ["Libellé", "name"],
        ["Date", "date", "date"],
        ["Frais payés (€)", "paid", "number"],
        ["Frais déjà intégrés (€)", "embedded", "number"],
      ],
      (x) => [E(x.name), E(x.date), money(x.paid), money(x.embedded)],
    );
  const radar = () =>
    registry(
      "Radar boursier",
      "radar",
      [
        ["Indice ou actif", "name"],
        ["Dernier sommet", "peak", "number"],
        ["Cours actuel", "price", "number"],
        ["Lien HTTPS", "url"],
      ],
      (x) => [
        E(x.name),
        E(x.peak ?? "—"),
        E(x.price ?? "—") +
          (x.peak > 0 && x.price != null
            ? ` (${((x.price / x.peak - 1) * 100).toFixed(1)} %)`
            : ""),
        link(x.url),
      ],
    );
  const goals = () =>
    registry(
      "Objectifs personnalisés",
      "goals",
      [
        ["Objectif", "name"],
        ["Cible (€)", "target", "number"],
        ["Montant atteint (€)", "current", "number"],
      ],
      (x) => [
        E(x.name),
        money(x.target),
        money(x.current) +
          (x.target > 0 && x.current != null
            ? ` · ${((100 * x.current) / x.target).toFixed(1)} % · Reste ${money(Math.max(0, x.target - x.current))}`
            : ""),
      ],
    );
  const documents = () =>
    registry(
      "Répertoire documentaire",
      "documents",
      [
        ["Document", "name"],
        ["Référence ou chemin local", "path"],
        ["Lien HTTPS", "url"],
      ],
      (x) => [E(x.name), E(x.path), link(x.url)],
    );
  function assistant() {
    document.getElementById("details").click();
  }
  function simulate() {
    const ui = globalThis.mpSection?.(null, "close16");
    const d = ui?.root || document.getElementById("workspace16");
    const q = (x) => d.querySelector(x);
    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close16">Fermer</button></div>${body}`;
        q("#close16").onclick = () => d.close();
        if (!d.open) d.showModal();
      });
    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });
    const now = new Date(),
      m = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0"),
      v = data.v14?.months?.[m],
      policy = data.v14?.policy,
      c = v
        ? finance15.calc(
            !v.closed
              ? {
                  ...v,
                  target:
                    finance15.target(policy, m, data.v14?.flows) ?? v.target,
                }
              : v,
          )
        : null;
    const net = globalThis.patrimoineHistory?.currentNet(data),
      cash = data.assets.filter((a) => a.type === "Liquidités");
    const isTerm = (a) =>
      /compte\s+a\s+terme/i.test(
        (a.account + " " + a.name)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, ""),
      );
    const reserve = globalThis.mpReserve17?.() ?? null;
    const rate =
      net > 0 && c ? Math.round(((c.net * 1200) / net) * 100) / 100 : null;
    show(
      "Simulateurs financiers",
      form(
        input("Capital (€)", "capital", "number", net) +
          input("Rendement annuel net (%)", "rate", "number", rate) +
          input(
            "Inflation annuelle (%)",
            "inflation",
            "number",
            policy?.inflation,
          ) +
          input(
            "Durée (années)",
            "years",
            "number",
            data.demo?.horizonAnnees ?? 30,
          ) +
          input("Dépenses mensuelles (€)", "expenses", "number", v?.wanted) +
          input(
            "Excédent liquide hors matelas et compte à terme (€)",
            "reserve",
            "number",
            reserve,
          ) +
          input(
            "Écart de rendement des scénarios (points)",
            "spread",
            "number",
            2,
          ),
        "Calculer",
      ) + '<div id="result16"></div>',
    );
    bind((v) => {
      const args = [
        "capital",
        "rate",
        "inflation",
        "years",
        "expenses",
        "reserve",
      ].map((k) => num(v[k]));
      const margin = policy?.margin;
      if (!Number.isFinite(margin))
        return alert(
          "Renseigner la marge annuelle dans les règles de préservation.",
        );
      const p = finance15.projection(...args, margin);
      if (!p)
        return alert(
          "Hypothèses invalides : réserve incluse dans le capital, durée en mois entiers.",
        );
      const scenarios = pilotage22.scenarios(args, margin, num(v.spread));
      if (!scenarios || scenarios.some((x) => !x))
        return alert("Écart de scénarios invalide.");
      q("#result16").innerHTML =
        table(
          ["Scénario", "Capital nominal", "Capital réel", "Rente indicative"],
          scenarios.map((x, i) => [
            ["Défavorable", "Intermédiaire", "Favorable"][i],
            money(x.nominal),
            money(x.real),
            money(x.rent),
          ]),
        ) +
        table(
          ["Indicateur", "Résultat"],
          [
            ["Capital nominal après dépenses", money(p.nominal)],
            ["Capital en euros constants", money(p.real)],
            ["Rente mensuelle indicative (inflation + marge)", money(p.rent)],
            [
              "Capital pour couvrir les dépenses (inflation + marge)",
              money(p.required),
            ],
            [
              "Autonomie indicative de la réserve",
              p.autonomy === null
                ? "Pas de déficit initial"
                : p.autonomy.toFixed(1) + " mois",
            ],
          ],
        ) +
        `<p>Rendement constant supposé, dépenses indexées sur l’inflation, réserve incluse dans le capital. Marge : ${E(margin)} %. ${p.exhausted === null ? "" : "Capital insuffisant dès le mois " + p.exhausted + "."} L’autonomie suppose un déficit mensuel initial constant. Le rendement prérempli annualise les revenus du mois : hypothèse modifiable, non garantie.</p>`;
    });
  }
  // Projection à partir des situations datées et des hypothèses des placements.
  function calculateRentSimulation() {
    const history = globalThis.patrimoineHistory;
    const engine = globalThis.mpPatrimonial;
    const source = history.view(data);
    const reference = history.reference(data);
        const wanted = data.strategy?.wanted ?? 0;
    const missing = source.assets.filter(
      (a) =>
        a.value !== 0 &&
        (!Number.isFinite(a.estimatedNetRate) || a.estimatedNetRate < -100),
    );
    const complete =
      !!reference &&
      Number.isFinite(getAnnualInflation()) &&
      Number.isFinite(wanted) &&
      wanted >= 0 &&
      !missing.length &&
      source.assets.every(
        (a) => Number.isFinite(a.value) && Number.isFinite(a.cost),
      );
    const reserve = engine.getPatrimonialSummary("Liquidités", source).target;
    const grow = (assets) =>
      assets.map((a) => ({
        ...a,
        value:
          a.value === 0
            ? 0
            : a.value * Math.pow(1 + a.estimatedNetRate / 100, 1 / 12),
        cost:
          a.type === "Liquidités"
            ? a.cost
            : a.cost * Math.pow(1 + getAnnualInflation() / 100, 1 / 12),
      }));
    const project = (amount) => {
      let assets = source.assets,
        shortfall = 0;
      const values = Array.from({ length: 13 }, (_, month) => {
        if (month && !complete) return null;
        if (month) {
          assets = grow(assets);
          let remaining = amount;
          const take = (eligible, requested) => {
            const total = eligible.reduce(
              (sum, a) => sum + Math.max(0, a.value),
              0,
            );
            const paid = Math.min(requested, total);
            if (total > 0)
              eligible.forEach((a) => {
                a.value = Math.max(
                  0,
                  a.value - (paid * Math.max(0, a.value)) / total,
                );
              });
            return paid;
          };
          const cash = assets.filter((a) => a.type === "Liquidités");
          const excess = Math.max(
            0,
            cash.reduce((sum, a) => sum + a.value, 0) - reserve,
          );
          remaining -= take(cash, Math.min(remaining, excess));
          remaining -= take(
            assets.filter((a) => a.type !== "Liquidités"),
            remaining,
          );
          shortfall += Math.max(0, remaining);
        }
        return engine.getAvailableRent({ ...source, assets }).total;
      });
      return { values, shortfall };
    };
    const without = project(0),
      withRent = project(wanted);
    const shortfall = withRent.shortfall;
    const initial = without.values[0];
    const feasible = (p) =>
      Number.isFinite(p.values[12]) &&
      p.values[12] >= initial &&
      p.shortfall < 0.000001;
    let advised = null;

if (complete && Number.isFinite(initial) &&
    (initial <= 0 || (Number.isFinite(without.values[12]) && !feasible(without)))) {
  advised = 0;
} else if (complete && Number.isFinite(initial) && feasible(without)) {
      let lo = 0,
        hi = Math.max(
          1,
          source.assets.reduce((sum, a) => sum + Math.max(0, a.value), 0),
        );
      for (let i = 0; i < 60 && feasible(project(hi)); i++) hi *= 2;
      if (!feasible(project(hi))) {
        for (let i = 0; i < 70; i++) {
          const mid = (lo + hi) / 2;
          if (feasible(project(mid))) lo = mid;
          else hi = mid;
        }
        advised = Math.floor(lo * 100) / 100;
      }
    }
        return {
      reference,
      wanted,
      complete,
      missing,
      without,
      withRent,
      shortfall,
      initial,
      advised,
      project
    };
  }

  globalThis.mpCalculateAdvisedRent = () =>
    calculateRentSimulation().advised;

  function rentSimulation() {
    const {
      reference,
      wanted,
      complete,
      missing,
      without,
      withRent,
      shortfall,
      initial,
      advised,
      project
    } = calculateRentSimulation();

    const recommended = advised === null ? null : project(advised);
    const points = without.values.map((rent, month) => ({
      month,
      rent,
      withdrawn: withRent.values[month],
      recommended: recommended?.values[month] ?? null,
    }));
        const advisedLabel =
      advised === null
        ? "Rente i : indisponible"
        : initial <= 0
          ? "Rente i : 0 €/mois (capital à reconstituer)"
          : `Rente i : ${advised.toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })} €/mois`;

    const series = [
      ["rent", "Sans retrait mensuel", ""],
      [
        "withdrawn",
        `Rente souhaitée : ${money(wanted)}/mois`,
        "8 5",
      ],
    ];
    if (recommended) series.push(["recommended", advisedLabel, "12 4 2 4"]);
    const values = points
      .flatMap((p) => series.map(([k]) => p[k]))
      .filter(Number.isFinite);
    const low = Math.min(0, ...values),
      high = Math.max(1, ...values),
      span = high - low;
    const min = low - span * 0.08,
      max = high + span * 0.08;
    const x = (m) => 105 + m * 78,
      y = (v) => 25 + ((max - v) / (max - min)) * 315;
    const grid = Array.from({ length: 6 }, (_, i) => {
      const v = min + ((max - min) * i) / 5;
      return `<line x1="105" x2="1041" y1="${y(v)}" y2="${y(v)}" stroke="#344354"/><text x="96" y="${y(v) + 5}" text-anchor="end">${E(money(v))}</text>`;
    }).join("");
    const labels = points
      .map(
        (p) =>
          `<text x="${x(p.month)}" y="365" text-anchor="middle">M+${p.month}</text>`,
      )
      .join("");
    const color = (v) => (v > 0 ? "#42dda0" : v < 0 ? "#ff626d" : "#ffffff");
    const zero = `<line x1="105" x2="1041" y1="${y(0)}" y2="${y(0)}" stroke="#a0aab8" stroke-width="1.5"/>`;
    const lines = series
      .map(([k, label, dash]) => {
        const rows = points.filter((p) => Number.isFinite(p[k]));
        const seriesColor = (v) => (k === "recommended" ? "#60a5fa" : color(v));
        const segment = (xa, va, xb, vb) =>
          `<line x1="${xa}" y1="${y(va)}" x2="${xb}" y2="${y(vb)}" stroke="${seriesColor((va + vb) / 2)}" stroke-width="3" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
        const paths = rows
          .slice(1)
          .map((b, i) => {
            const a = rows[i],
              va = a[k],
              vb = b[k],
              xa = x(a.month),
              xb = x(b.month);
            if (va * vb < 0) {
              const cross = xa + ((xb - xa) * -va) / (vb - va);
              return segment(xa, va, cross, 0) + segment(cross, 0, xb, vb);
            }
            return segment(xa, va, xb, vb);
          })
          .join("");
        return (
          paths +
          rows
            .map(
              (p) =>
                `<circle cx="${x(p.month)}" cy="${y(p[k])}" r="4" fill="${seriesColor(p[k])}"><title>${E(label)} · M+${p.month} : ${E(money(p[k]))}</title></circle>`,
            )
            .join("")
        );
      })
      .join("");
    const legend = series
      .map(([k, label, dash]) => {
        const v = points[12][k];
        return `<span style="color:${k === "recommended" ? "#60a5fa" : Number.isFinite(v) ? color(v) : "#a0aab8"}">${dash ? "┄┄" : "━━"} ${E(label)}</span>`;
      })
      .join("");
    const date = reference
      ? reference.split("-").reverse().join("/")
      : "non renseignée";
    const notice = complete
            ? `Hypothèses constantes, gains capitalisés, sans apport. Rente souhaitée : ${money(wanted)}/mois (soit ${money(wanted * 12)} sur 12 mois). Objectifs : protection du matelas de sécurité et préservation du capital de référence. Projection non garantie.${shortfall > 0.005 ? " Retraits non couverts : " + money(shortfall) + "." : ""}`
      : missing.length
        ? `Projection indisponible : rendement à renseigner dans les fiches (${missing.length} placement(s)).`
        : "Projection indisponible : vérifier les données et la stratégie.";
        const graph = `<p>Départ : ${E(date)} · Projection sur 12 mois</p>
      <p><strong>${E(advisedLabel)}</strong></p>
      <div class="projection-legend">${legend}</div>
      <svg viewBox="0 0 1080 380" role="img"
        aria-label="Impact du retrait mensuel envisagé sur ma rente disponible sur douze mois"
        fill="currentColor" font-size="13">
        ${grid}${zero}${labels}${lines}
      </svg>
      <small>${E(notice)} ${E(
        advised === null
          ? "Aucun retrait constant préservant la réserve initiale calculable avec ces hypothèses."
          : "Rente i arrondie au centime inférieur, visant la réserve initiale à M+12 en euros courants."
      )}</small>`;

    const existing = q("#rentSimulationGraph");

    if (existing && d.open) {
      existing.innerHTML = graph;
      return;
    }

    show(
      "Simulateur de future rente",
      `<div class="rent-projection">
        <label>Rente souhaitée (€/mois)
          <input id="simulationWanted" type="number"
            min="0" step="0.01" value="${E(wanted)}">
        </label>
        <div id="rentSimulationGraph">${graph}</div>
      </div>`,
    );

    q("#simulationWanted").oninput = (e) => {
      const value = e.target.value === ""
        ? 0
        : e.target.valueAsNumber;

      if (!Number.isFinite(value) || value < 0) return;

      data.strategy ??= {};
      data.strategy.wanted = value;

      saveAll();
      rentSimulation();
    };
  }
  function bilan() {
    const ui = globalThis.mpSection?.(null, "close16");
    const d = ui?.root || document.getElementById("workspace16");
    const q = (x) => d.querySelector(x);
    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close16">Fermer</button></div>${body}`;
        q("#close16").onclick = () => d.close();
        if (!d.open) d.showModal();
      });
    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });
    const b = finance15.bilan(data),
      m = b.month,
      v = data.v14?.months?.[m],
      c = v ? finance15.calc(v) : null;
    const pct = (x) =>
      Number.isFinite(x) ? E(x.toFixed(2).replace(".", ",")) + " %" : "—";
    const rows = [
      ["Capital initial", money(b.initial)],
      ["Apports externes cumulés", money(b.apports)],
      ["Capital nominal à protéger", money(b.floor)],
      ["Patrimoine actuel", money(b.net)],
      ["Variation par rapport au capital apporté", money(b.delta)],
      ["Variation du capital apporté (%)", pct(b.percent)],
      ["Capital à préserver", money(b.target)],
      ["Déficit de préservation", money(b.deficit)],
      ["Salaires cumulés enregistrés", money(b.withdrawals)],
      [
        "Patrimoine + retraits enregistrés",
        money(
          b.net !== null && b.withdrawals !== null
            ? b.net + b.withdrawals
            : null,
        ),
      ],
      [
        "Résultat nominal avec retraits réintégrés",
        money(
          b.delta !== null && b.withdrawals !== null
            ? b.delta + b.withdrawals
            : null,
        ),
      ],
      ["Revenus nets du mois", money(c?.net)],
      ["Salaire souhaité", money(v?.wanted)],
      ["Salaire disponible restant", money(b.remaining)],
      ["Objectif patrimonial", money(data.goal)],
      [
        "Progression vers l’objectif",
        pct(data.goal > 0 && b.net !== null ? (100 * b.net) / data.goal : null),
      ],
      [
        "Montant restant pour atteindre l’objectif",
        money(
          data.goal > 0 && b.net !== null
            ? Math.max(0, data.goal - b.net)
            : null,
        ),
      ],
    ];
    show(
      "Bilan & Objectifs",
      `<p class="${b.delta < 0 ? "negative" : b.deficit > 0 ? "" : "positive"}">${E(b.message)}</p>` +
        table(["Indicateur", "Résultat"], rows) +
        "<p>La variation du patrimoine restant inclut les retraits et ne mesure pas à elle seule la performance des placements.</p>",
    );
  }
  const bilanLink = document.querySelector('nav a[href="#goals"]');
  if (bilanLink)
    bilanLink.onclick = (e) => {
      e.preventDefault();
      bilan();
    };
  const rentLink = document.querySelector('nav a[href="#simulation"]');
  if (rentLink)
    rentLink.onclick = (e) => {
      e.preventDefault();
      rentSimulation();
    };
  function stress() {
    const ui = globalThis.mpSection?.(null, "close16");
    const d = ui?.root || document.getElementById("workspace16");
    const q = (x) => d.querySelector(x);
    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close16">Fermer</button></div>${body}`;
        q("#close16").onclick = () => d.close();
        if (!d.open) d.showModal();
      });
    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });
    show(
      "Stress test",
      form(
        types
          .map((t, i) => input("Variation " + t + " (%)", "t" + i, "number", 0))
          .join("") +
          input("Variation des revenus (%)", "income", "number", 0) +
          input("Revenus mensuels nets de référence (€)", "base", "number"),
        "Simuler",
      ) + '<div id="result16"></div>',
    );
    bind((v) => {
      if (
        !data.assets.length ||
        data.assets.some((a) => !Number.isFinite(a.value))
      )
        return alert("Valoriser tous les actifs.");
      const rates = types.map((t, i) => num(v["t" + i]));
      const r = num(v.income),
        b = num(v.base);
      if (
        [...rates, r, b].some((x) => x === null || !Number.isFinite(x)) ||
        [...rates, r].some((x) => x < -100) ||
        b < 0
      )
        return alert("Hypothèses invalides");
      const before = data.assets.reduce((a, x) => a + x.value, 0),
        after = data.assets.reduce(
          (a, x) => a + x.value * (1 + rates[types.indexOf(x.type)] / 100),
          0,
        );
      q("#result16").innerHTML = table(
        ["Indicateur", "Résultat"],
        [
          ["Actifs avant", money(before)],
          ["Actifs après", money(after)],
          ["Variation", money(after - before)],
          ["Revenus après choc", money(b * (1 + r / 100))],
        ],
      );
    });
  }
  function report() {
    const rows = Object.entries(data.v14.months)
      .filter(([m, v]) => v.closed)
      .sort();
    show(
      "Rapports des clôtures",
      table(
        [
          "Mois",
          "Capital avant retrait",
          "Cible",
          "Revenus nets",
          "Retrait",
          "Déficit après retrait",
        ],
        rows.map(([m, v]) => {
          const c = finance15.calc(v);
          return [
            E(m),
            money(v.capital),
            money(v.target),
            money(c?.net),
            money(v.withdrawn),
            money(c?.afterDeficit),
          ];
        }),
      ) + `<button id="print16">Imprimer / PDF</button>`,
    );
    q("#print16").onclick = () => window.print();
  }
  function privacy() {
    document.body.classList.toggle("privacy16");
  }
  const eye = document.createElement("button");
  eye.textContent = "◉ Confidentialité";
  eye.onclick = privacy;
  document.querySelector("header").append(eye);
  nav("Actualiser mon patrimoine", assistant);
  nav("Calendrier patrimonial", events);
  nav("Simulateurs avancés", simulate);
  nav("Stress test", stress);
  nav("Radar boursier", radar);
  nav("Frais et fiscalité", fees);
  nav("Objectifs personnalisés", goals);
  nav("Documents", documents);
  nav("Rapports des clôtures", report);
})();
