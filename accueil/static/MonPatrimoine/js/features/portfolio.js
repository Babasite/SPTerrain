(() => {
  const s = (data.v14 ??= {
    institutions: [],
    months: {},
    goals: [],
    events: [],
  });
  const persist = () => {
    save();
    render();
  };
  const id = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2);
  const n = (v) => (v === "" ? null : Number(v));
  const valid = (v) => typeof v === "number" && Number.isFinite(v);
  const safe = (u) => {
    try {
      const x = new URL(u);
      return x.protocol === "https:" && !x.username && !x.password
        ? x.href
        : null;
    } catch {
      return null;
    }
  };
  const dialog = document.createElement("dialog");
  dialog.id = "workspace14";
  document.body.append(dialog);
    let tutorialCleanup = null;

  function clearTutorialHighlight() {
    tutorialCleanup?.();
    tutorialCleanup = null;
  }

  function highlightTutorial(root, fields, blocks = []) {
    clearTutorialHighlight();

    tutorialCleanup =
      globalThis.mpTutorialHighlight?.(
        root,
        fields,
        blocks
      ) ?? null;
  }

  dialog.addEventListener("close", () => {
    if (!dialog.open) clearTutorialHighlight();
  });
  dialog.addEventListener("close", () => {
  if (!dialog.open) {
    globalThis.mpOnboardingContinue = null;
    globalThis.mpOnboardingBack = null;
    globalThis.mpOnboardingPhase = null;
  }
});
  function show(title, body) {
        clearTutorialHighlight();
    dialog.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="v14close">Fermer</button></div>${body}`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("#v14close").onclick = () => dialog.close();
  }
  const q = (x) => dialog.querySelector(x);
  const field = (label, key, value = "", type = "text") =>
    `<label>${label}<input name="${key}" type="${type}" ${type === "number" ? 'step="any"' : ""} value="${esc(value ?? "")}"></label>`;
  const form = (body) =>
    `<form id="v14form">${body}<button type="submit">Enregistrer</button></form>`;
  function bind(fn) {
    q("#v14form").onsubmit = (e) => {
      e.preventDefault();
      fn(Object.fromEntries(new FormData(e.target)));
    };
  }
  function link(u, label) {
    return safe(u)
      ? `<a class="v14link" href="${esc(safe(u))}" target="_blank" rel="noopener noreferrer">↗ ${esc(label)}</a>`
      : "";
  }
  function institutions() {
       show(
      "Mes établissements",
      `
        <button id="add14">+ Ajouter un établissement</button>

        <div class="v14grid">
          ${s.institutions.map((x) => {
            const placements = data.assets.filter(
              (a) => a.institution === x.id
            );

            const total = placements.reduce(
              (sum, a) => sum + (valid(a.value) ? a.value : 0),
              0
            );

            const enveloppes = new Set(
              placements
                .map((a) => (a.account || "").trim())
                .filter(Boolean)
            );

            const incomplet = placements.some(
              (a) => !valid(a.value)
            );
                        // Capital investi par établissement.
            const capitalIncomplet = placements.some(
              (a) => !valid(a.cost)
            );

            const capitalInvesti = capitalIncomplet
              ? null
              : placements.reduce(
                  (sum, a) => sum + a.cost,
                  0
                );

            // Gain ou perte latente globale.
            const gainTotal =
              capitalIncomplet || incomplet
                ? null
                : total - capitalInvesti;

            // Affichage des gains et pertes.
            const afficherGain = (gain, capital = null) => {
              if (!valid(gain)) return "—";

              const montant = Math.round(gain * 100) / 100;

              const couleur =
                montant > 0
                  ? "#4ade80"
                  : montant < 0
                    ? "#ff7777"
                    : "inherit";

              const signe = montant > 0 ? "+" : "";

              const pourcentage =
                valid(capital) && capital > 0
                  ? ` (${gain > 0 ? "+" : ""}${(
                      (gain / capital) * 100
                    ).toLocaleString("fr-FR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })} %)`
                  : "";

              return `<span style="color:${couleur};">
                ${signe}${money8(montant)}${pourcentage}
              </span>`;
            };

            return `
              <article>

                <div style="
                  display:flex;
                  justify-content:space-between;
                  align-items:center;
                  flex-wrap:wrap;
                  gap:12px;
                ">
                  <h3>
                    ${esc(x.name)}
                    ${x.archived ? "(archivé)" : ""}
                  </h3>

                                   <div style="text-align:right;">
                    <strong style="
                      font-size:1.5rem;
                      color:#4ade80;
                    ">
                      ${money8(total)}
                    </strong>

                    <div style="margin-top:6px;">
                      Investi :
                      <strong>
                        ${capitalIncomplet
                          ? "Incomplet"
                          : money8(capitalInvesti)}
                      </strong>
                    </div>

                    <div style="margin-top:4px;">
                      ${afficherGain(gainTotal, capitalInvesti)}
                    </div>
                  </div>
                </div>

                <p>${esc(x.category || "")}</p>

                <p>
                  ${placements.length} placement(s)
                  · ${enveloppes.size} enveloppe(s) fiscale(s)
                </p>

                ${placements.length ? `
                  <table>
                    <thead>
                                           <tr>
                        <th>Placement</th>
                        <th>Enveloppe</th>
                        <th>Capital investi</th>
                        <th>Valorisation</th>
                        <th>Gain / perte</th>
                      </tr>
                    </thead>

                                       <tbody>
                      ${placements.map((a) => `
                        <tr>
                          <td>${esc(a.name)}</td>
                          <td>${esc(a.account || "—")}</td>
                          <td>
                            ${valid(a.cost) ? money8(a.cost) : "Non renseigné"}
                          </td>
                          <td>${money8(a.value)}</td>
                          <td>
                            ${afficherGain(
                              valid(a.cost) && valid(a.value)
                                ? a.value - a.cost
                                : null
                            )}
                          </td>
                        </tr>
                      `).join("")}

                      <tr>
                        <td><strong>Total</strong></td>
                        <td></td>
                        <td>
                          <strong>
                            ${capitalIncomplet
                              ? "Incomplet"
                              : money8(capitalInvesti)}
                          </strong>
                        </td>
                        <td>
                          <strong>${money8(total)}</strong>
                        </td>
                        <td>
                          <strong>${afficherGain(gainTotal)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                ` : `
                  <p>Aucun placement associé.</p>
                `}

                ${incomplet ? `
                  <p>
                    Total partiel : certaines valorisations
                    ne sont pas renseignées.
                  </p>
                ` : ""}

                <p>
                  ${(x.links || [])
                    .map((l) => link(l.url, l.label))
                    .join(" ")}
                </p>

                <button data-edit="${x.id}">
                  Modifier
                </button>

                <button data-archive="${x.id}">
                  ${x.archived ? "Réactiver" : "Archiver"}
                </button>

                <button data-delete="${x.id}">
                  Supprimer
                </button>

              </article>
            `;
          }).join("")}
        </div>
      `,
    );
    q("#add14").onclick = () => editInstitution();
    dialog
      .querySelectorAll("[data-edit]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            editInstitution(
              s.institutions.find((x) => x.id === b.dataset.edit),
            )),
      );
    dialog.querySelectorAll("[data-archive]").forEach(
      (b) =>
        (b.onclick = () => {
          const x = s.institutions.find((x) => x.id === b.dataset.archive);
          x.archived = !x.archived;
          persist();
          institutions();
        }),
    );
    dialog.querySelectorAll("[data-delete]").forEach(
      (b) =>
        (b.onclick = () => {
          if (
            data.assets.some((a) => a.institution === b.dataset.delete) ||
            (data.v22?.series || []).some(
              (a) =>
                a.institution === b.dataset.delete ||
                a.institution ===
                  s.institutions.find((x) => x.id === b.dataset.delete)?.name,
            )
          )
            return alert(
              "Établissement associé à des placements ou historiques : archivez-le plutôt.",
            );
          if (confirm("Supprimer cet établissement non associé ?")) {
            s.institutions = s.institutions.filter(
              (x) => x.id !== b.dataset.delete,
            );
            persist();
            institutions();
          }
        }),
    );
  }
  function editInstitution(x = { id: id(), links: [] }) {
    show(
      "Fiche établissement",
      form(
        field("Nom", "name", x.name) +
          field("Catégorie", "category", x.category) +
          `<label>Liens HTTPS (un par ligne : libellé | adresse)<textarea name="links" rows="6">${esc(x.links.map((l) => l.label + " | " + l.url).join("\n"))}</textarea></label>`,
      ),
    );
    bind((v) => {
      if (!v.name.trim()) return alert("Nom requis");
      const links = v.links
        .split("\n")
        .filter((l) => l.trim())
        .map((l) => {
          const [label, ...u] = l.split("|");
          return { label: label.trim(), url: u.join("|").trim() };
        });
      if (links.some((l) => !l.label || !safe(l.url)))
        return alert(
          "Chaque lien doit contenir un libellé et une adresse HTTPS valide.",
        );
      const obj = { ...x, name: v.name.trim(), category: v.category, links };
      s.institutions = s.institutions.filter((y) => y.id !== x.id).concat(obj);
      persist();
      institutions();
    });
  }
  const money8 = (x) =>
    Number.isFinite(x)
      ? new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: "EUR",
        }).format(x)
      : "—";
  const titles15 = {
    Liquidités: "Liquidités (Matelas de sécurité)",
    Immobilier: "Immobilier / SCPI",
    Actions: "Autres actions",
    Crypto: "Cryptomonnaies",
    Autres: "Actifs alternatifs",
    ETF: "ETF",
  };
  function alternativeTarget16(a) {
    const rate = data.v14?.policy?.inflation;
    const matches = (data.v22?.series || []).filter(
      (s) => a.id30 && s.assetId30 === a.id30,
    );
    if (!valid(rate) || rate <= -100 || matches.length !== 1 || !valid(a.cost))
      return null;
    const rows = [...matches[0].rows].sort((a, b) =>
      a.month.localeCompare(b.month),
    );
    const month = (x) =>
      /^\d{4}-(0[1-9]|1[0-2])$/.test(x || "")
        ? +x.slice(0, 4) * 12 + +x.slice(5)
        : NaN;
    const end = month(a.updated?.slice(0, 7));
    if (!rows.length || !rows[0].opening || !Number.isFinite(end)) return null;
    let lots = [],
      cost = 0,
      prev = null;
    for (const r of rows) {
      const m = month(r.month);
      if (m > end) break;
      if (
        !Number.isFinite(m) ||
        (prev !== null && m !== prev + 1) ||
        !valid(r.heldCost) ||
        r.heldCost < 0
      )
        return null;
      if (prev === null) {
        lots.push({ cost: r.heldCost, m });
        cost = r.heldCost;
      } else {
        const added = r.buy,
          sold = r.soldCost;
        if (
          !valid(added) ||
          !valid(sold) ||
          added < 0 ||
          sold < 0 ||
          sold > cost ||
          Math.abs(cost + added - sold - r.heldCost) > 0.01
        )
          return null;
        if (sold > 0) {
          const ratio = (cost - sold) / cost;
          lots.forEach((l) => (l.cost *= ratio));
        }
        if (added > 0) lots.push({ cost: added, m });
        cost = r.heldCost;
      }
      prev = m;
    }
    if (prev !== end || Math.abs(cost - a.cost) > 0.01) return null;
    return lots.reduce(
      (n, l) => n + l.cost * Math.pow(1 + rate / 100, (end - l.m) / 12),
      0,
    );
  }
  globalThis.mpIndexedCost = alternativeTarget16;
  /**
   * Calcule le capital investi d'une catégorie patrimoniale.
   * Retourne null si une donnée nécessaire est indisponible.
   */
  function getInvestedCapital(type, source = data) {
    const placements = source.assets.filter(
      (placement) => placement.type === type,
    );

    if (!placements.every((placement) => valid(placement.cost))) {
      return null;
    }

    const total = placements.reduce(
      (total, placement) => total + placement.cost,
      0,
    );

    return valid(total) ? total : null;
  }

  /**
   * Calcule le capital nécessaire pour anticiper
   * une année d'inflation.
   */
  function getAnticipatedCapital(investedCapital) {
    const inflation = getAnnualInflation();

    if (!valid(investedCapital) || inflation === null) {
      return null;
    }

    const anticipatedCapital = investedCapital * (1 + inflation / 100);

    return valid(anticipatedCapital) ? anticipatedCapital : null;
  }
  function getPatrimonialSummary(type, source = data) {
    const aa = source.assets.filter((a) => a.type === type),
      value = aa.every((a) => valid(a.value))
        ? aa.reduce((n, a) => n + a.value, 0)
        : null;
    const cfg = data.reserveGoals16 || {},
      security = cfg.security ?? 20000,
      pleasure = cfg.pleasure ?? 15000;
    // Catégories utilisant le résumé patrimonial commun.
    const hasCapitalSummary = [
      "Liquidités",
      "Immobilier",
      "ETF",
      "Actions",
      "Crypto",
      "Autres",
    ].includes(type);

    const investedCapital = hasCapitalSummary
      ? getInvestedCapital(type, source)
      : null;

    const anticipatedCapital = hasCapitalSummary
      ? getAnticipatedCapital(investedCapital)
      : null;

    let target = null,
      label = "";
    if (type === "Liquidités") {
      target = security + pleasure;
      label = `${money8(target)} (${money8(security)} de sécurité + ${money8(pleasure)} de plaisir et projets)`;
    }
    // Hors liquidités, l'objectif correspond au capital à anticiper.
    else if (hasCapitalSummary) {
      target = anticipatedCapital;
      label = `préserver le capital investi, corrigé de l’inflation (${money8(target)})`;
    }
    const gap =
      valid(value) && valid(target)
        ? Math.round((value - target) * 100) / 100
        : null;
    return {
      value,
      target,
      label,
      gap,
      investedCapital,
      anticipatedCapital,
      hasCapitalSummary,
    };
  }

  function gap15(type) {
    const {
      label,
      gap,
      investedCapital,
      anticipatedCapital,
      hasCapitalSummary,
    } = getPatrimonialSummary(type);
    const objectiveHtml = `
        <p>
            Objectif : ${label}
            ${
              type === "Liquidités"
                ? ' <button id="reserveGoals16" type="button">Modifier l’objectif</button>'
                : ""
            }
        </p>
    `;

    const gapHtml = `
        <p>
            Écart à l’objectif :
            <span style="color:${
              gap < 0 ? "#ff7777" : gap > 0 ? "#42dda0" : "inherit"
            }">
                ${gap > 0 ? "+" : ""}${money8(gap)}
            </span>
        </p>
    `;

    // Réutiliser le même résumé pour les six catégories.
    if (hasCapitalSummary) {
      return `
            ${objectiveHtml}

            <div class="liquidity-summary">
                ${gapHtml}

                <div class="liquidity-capitals">
                    <div>
                        Capital investi :
                        <strong>${money8(investedCapital)}</strong>
                    </div>

                    <div>
                        Capital à anticiper :
                        <strong>${money8(anticipatedCapital)}</strong>
                    </div>
                </div>

                <button id="add14">
                    + Ajouter un placement
                </button>
            </div>
        `;
    }

    return `${objectiveHtml}${gapHtml}`;
  }
 function editReserve16() {
  const cfg = data.reserveGoals16 || {};

  show(
    "Objectif du matelas de sécurité",
    form(
      field(
        "Réserve de sécurité (€)",
        "security",
        cfg.security ?? 20000,
        "number",
      ) +
        field(
          "Plaisir et projets (€)",
          "pleasure",
          cfg.pleasure ?? 15000,
          "number",
        ),
    ),
  );

  if (globalThis.mpOnboardingPhase === "rentReserve") {
    q("#v14close").textContent = "Retour";
        const reserveForm = q("#v14form");

    const fields = [
      [
        reserveForm.elements.security,
        () =>
          valid(reserveForm.elements.security.valueAsNumber) &&
          reserveForm.elements.security.valueAsNumber >= 0
      ],
      [
        reserveForm.elements.pleasure,
        () =>
          valid(reserveForm.elements.pleasure.valueAsNumber) &&
          reserveForm.elements.pleasure.valueAsNumber >= 0
      ]
    ];

    highlightTutorial(
      reserveForm,
      fields,
      [
        [
          reserveForm,
          () => fields.every(([, validate]) => validate())
        ]
      ]
    );

    q("#v14close").onclick = () => {
      const back = globalThis.mpOnboardingBack;

      globalThis.mpOnboardingContinue = null;
      globalThis.mpOnboardingBack = null;
      globalThis.mpOnboardingPhase = null;

      dialog.close();
      back?.();
    };
  }

  bind((v) => {
    if (
      [v.security, v.pleasure].some(
        (x) => x === "" || !valid(+x) || +x < 0
      )
    )
      return alert("Renseigner deux montants positifs ou nuls.");

    data.reserveGoals16 = {
      security: +v.security,
      pleasure: +v.pleasure
    };

    persist();

    if (globalThis.mpOnboardingPhase === "rentReserve") {
      const next = globalThis.mpOnboardingContinue;

      globalThis.mpOnboardingContinue = null;
      globalThis.mpOnboardingBack = null;
      globalThis.mpOnboardingPhase = null;

      dialog.close();
      next?.();
    } else {
      assets("Liquidités");
    }
  });
}
  function income15(a) {
    const series =
      data.v22?.series?.filter((s) => a.id30 && s.assetId30 === a.id30) || [];
    if (series.length !== 1)
      return "<p>Revenus mensuels moyens : — · Rendement annuel estimé : —</p>";
    const rows = series[0].rows
      .filter((r) => !r.opening && /^\d{4}-\d{2}$/.test(r.month))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);
    const consecutive = rows.every(
      (r, i) =>
        !i ||
        +r.month.slice(0, 4) * 12 +
          +r.month.slice(5) -
          (+rows[i - 1].month.slice(0, 4) * 12 +
            +rows[i - 1].month.slice(5)) ===
          1,
    );
    const avg =
      rows.length && consecutive && rows.every((r) => valid(r.income))
        ? rows.reduce((n, r) => n + r.income, 0) / rows.length
        : null;
    return `<p>${a.type === "Immobilier" ? "Revenus" : "Dividendes"} mensuels moyens (${rows.length} mois) : ${money8(avg)}</p><p>Rendement annuel brut estimé (capital investi) : ${avg !== null && a.cost > 0 ? ((avg * 1200) / a.cost).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %" : "—"}</p>`;
  }
  function quote8(a) {
    if (a.type === "Immobilier") return income15(a);
    if (!["Actions", "Crypto", "ETF", "Autres"].includes(a.type)) return "";
    const g = valid(a.cost) && valid(a.value) ? a.value - a.cost : null;
    const qty = valid(a.quantity)
      ? a.quantity.toLocaleString("fr-FR", {
          maximumFractionDigits: a.type === "Crypto" ? 16 : 10,
        })
      : "—";
    return `<p>Investi : ${money8(a.cost)} · Quantité : ${qty}${a.unit ? " " + esc(a.unit) : ""}</p><p>Prix d’achat : ${money8(a.buyPrice)} · Cours : ${money8(a.marketPrice)}</p><p style="color:${g < 0 ? "#ff7777" : g > 0 ? "#42dda0" : "inherit"}">Gain / perte : ${money8(g)} ${g !== null && a.cost > 0 ? "(" + ((100 * g) / a.cost).toFixed(2) + " %)" : ""}</p><p>${esc(a.quoteDate || "")} ${link(a.quoteSource, "Source du cours")}</p>${["ETF", "Actions"].includes(a.type) ? income15(a) : ""}`;
  }
  function inventory() {
    const total = data.assets.reduce(
      (sum, a) => sum + (valid(a.value) ? a.value : 0),
      0,
    );
    const institution = (a) =>
      s.institutions.find((x) => x.id === a.institution);
    const status = (a) =>
      !valid(a.value)
        ? "Manquant"
        : a.updated?.slice(0, 7) === month()
          ? "À jour"
          : "À actualiser";
    const income = (a) => {
      const ss = (data.v22?.series || []).filter(
        (x) => a.id30 && x.assetId30 === a.id30,
      );
      if (ss.length !== 1) return null;
      const rr = ss[0].rows.filter((r) => r.month === month() && !r.opening);
      return rr.length === 1 && valid(rr[0].income) ? rr[0].income : null;
    };
    const gain = (a) =>
      valid(a.value) && valid(a.cost) ? a.value - a.cost : null;
    const cols = [
      ["name", "Placement"],
      ["type", "Catégorie"],
      ["institution", "Établissement"],
      ["cost", "Investi"],
      ["value", "Valeur"],
      ["gain", "Gain latent"],
      ["income", "Revenus du mois"],
      ["weight", "Poids"],
      ["updated", "Actualisation"],
      ["status", "État"],
    ];
    show(
      "Inventaire du patrimoine",
      `
      <button id="add14">+ Ajouter un placement</button>
<form id="debtForm">
  <label>Capital restant dû (€)
    <input id="debtInventory" type="number" min="0"
      step="0.01" required value="${data.debt ?? 0}"
      placeholder="0 si aucune dette">
  </label>
  <button type="submit">Enregistrer</button>
</form>
      <div class="inventory13filters"><label>Rechercher<input id="search13" placeholder="Nom, établissement, référence"></label><label>Catégorie<select id="category13"><option value="">Toutes</option>${types.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label><label>Établissement<select id="institution13"><option value="">Tous</option>${s.institutions.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select></label><label>État<select id="status19"><option value="">Tous</option><option>À jour</option><option>À actualiser</option><option>Manquant</option></select></label></div><p id="total13"></p><p>Poids sur tous les actifs valorisés, avant dettes. Revenus bruts du mois issus de la rentabilité cumulée ; — signifie non renseigné.</p><div class="inventory19scroll"><table><thead><tr>${cols.map(([k, l]) => `<th><button type="button" data-sort="${k}">${l}</button></th>`).join("")}<th>Actions / accès</th></tr></thead><tbody id="rows13"></tbody></table></div><section id="edit19"></section>`,
    );
    let sort = "value",
      dir = -1;
    const val = (a, k) =>
      ({
        institution: institution(a)?.name || "",
        gain: gain(a),
        income: income(a),
        weight: a.value,
        status: status(a),
      })[k] ??
      a[k] ??
      null;
    function refresh() {
      const term = q("#search13").value.toLocaleLowerCase("fr").trim(),
        cat = q("#category13").value,
        inst = q("#institution13").value,
        st = q("#status19").value;
      const rows = data.assets
        .map((a, i) => ({ a, i }))
        .filter(
          ({ a }) =>
            (!cat || a.type === cat) &&
            (!inst || a.institution === inst) &&
            (!st || status(a) === st) &&
            [a.name, a.reference, institution(a)?.name]
              .join(" ")
              .toLocaleLowerCase("fr")
              .includes(term),
        );
      rows.sort((x, y) => {
        const a = val(x.a, sort),
          b = val(y.a, sort);
        return a == null
          ? b == null
            ? 0
            : 1
          : b == null
            ? -1
            : dir *
              (typeof a === "number" && typeof b === "number"
                ? a - b
                : String(a).localeCompare(String(b), "fr"));
      });
      const sum = (fn) => {
        const vs = rows.map(({ a }) => fn(a));
        return (
          money8(vs.filter(valid).reduce((x, y) => x + y, 0)) +
          (vs.some((x) => !valid(x)) ? " (partiel)" : "")
        );
      };
      q("#total13").textContent =
        `${rows.length} placement(s) · Investi : ${sum((a) => a.cost)} · Valeur : ${sum((a) => a.value)} · Gain : ${sum(gain)} · Revenus : ${sum(income)} · Actifs valorisés globaux : ${money8(total)}`;
      q("#rows13").innerHTML =
        rows
          .map(
            ({ a, i }) =>
              `<tr><td>${esc(a.name)}</td><td>${esc(a.type)}</td><td>${esc(institution(a)?.name || "—")}</td><td>${money8(a.cost)}</td><td>${money8(a.value)}</td><td>${money8(gain(a))}</td><td>${money8(income(a))}</td><td>${total > 0 && valid(a.value) ? ((100 * a.value) / total).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %" : "—"}</td><td>${esc(/^\d{4}-\d{2}-\d{2}$/.test(a.updated || "") ? a.updated.split("-").reverse().join("/") : a.updated || "—")}</td><td>${status(a)}</td><td><button data-asset="${i}">Modifier</button> <button data-update89="${i}">Actualiser</button> <button data-history89="${i}">Historique</button> ${(institution(a)?.links || []).map((l) => link(l.url, l.label)).join(" ")}</td></tr>`,
          )
          .join("") ||
        '<tr><td colspan="11">Aucun placement correspondant</td></tr>';
      bind89(undefined);
      dialog
        .querySelectorAll("[data-asset]")
        .forEach(
          (b) =>
            (b.onclick = () => editAsset(+b.dataset.asset, undefined, true)),
        );
      dialog.querySelectorAll("[data-sort]").forEach((b) => {
        b.closest("th").setAttribute(
          "aria-sort",
          b.dataset.sort === sort
            ? dir === 1
              ? "ascending"
              : "descending"
            : "none",
        );
      });
    }
    if (typeof globalThis.mpOnboardingBack === "function") {
  q("#v14close").textContent = "Retour";
    const debtInput = q("#debtInventory");

  const debtValid = () =>
    valid(debtInput.valueAsNumber) &&
    debtInput.valueAsNumber >= 0;

  highlightTutorial(
    q("#debtForm"),
    [[debtInput, debtValid]],
    [[q("#debtForm"), debtValid]]
  );

  q("#v14close").onclick = () => {
    const back = globalThis.mpOnboardingBack;

    globalThis.mpOnboardingContinue = null;
    globalThis.mpOnboardingBack = null;
    globalThis.mpOnboardingPhase = null;

    dialog.close();
    back();
  };
}

q("#add14").onclick = () => editAsset(-1, undefined, true);
    q("#debtForm").onsubmit = (e) => {
  e.preventDefault();
  const debt = q("#debtInventory").valueAsNumber;

  if (!Number.isFinite(debt) || debt < 0) return;

  data.debt = debt;
persist();

if (typeof globalThis.mpOnboardingContinue === "function") {
  const continuer = globalThis.mpOnboardingContinue;

  globalThis.mpOnboardingContinue = null;
  globalThis.mpOnboardingBack = null;
  globalThis.mpOnboardingPhase = null;

  dialog.close();
  continuer();
}
};
    q("#search13").oninput = refresh;
    for (const sel of ["#category13", "#institution13", "#status19"])
      q(sel).onchange = refresh;
    dialog.querySelectorAll("[data-sort]").forEach(
      (b) =>
        (b.onclick = () => {
          dir = sort === b.dataset.sort ? -dir : 1;
          sort = b.dataset.sort;
          refresh();
        }),
    );
    refresh();
  }
  // V8.9 : instantanés indépendants des écritures mensuelles de revenus.
  function snapshot89(a) {
    const { snapshots89, ...rest } = a;
    return structuredClone(rest);
  }
  function today89() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function date89(d) {
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(d || "") &&
      Number.isFinite(Date.parse(d)) &&
      new Date(d).toISOString().slice(0, 10) === d
    );
  }
    function confirmValuationDate89(d) {
    if (!d) return true;

    if (!date89(d)) {
      alert("Date de valorisation invalide.");
      return false;
    }

    if (d > today89()) {
      alert(
        "La date de valorisation ne peut pas être future."
      );
      return false;
    }

    const limit = new Date();
    limit.setFullYear(limit.getFullYear() - 50);

    if (new Date(d) < limit) {
      return confirm(
        "La date de valorisation (" +
        d.split("-").reverse().join("/") +
        ") remonte à plus de 50 ans.\n\n" +
        "Confirmez-vous cette date ?"
      );
    }

    return true;
  }
    function history89(i, type) {
    const a = data.assets[i];

    const rows = [
      ...(a.snapshots89 || []).map((r, index) => ({
        r,
        index,
        current: false,
      })),
      {
        r: snapshot89(a),
        index: -1,
        current: true,
      },
    ].sort((x, y) =>
      (y.r.updated || "").localeCompare(x.r.updated || "")
    );

    show(
      "Historique — " + esc(a.name),
      `
        <button id="back89">Retour</button>

        <p>
          Situations enregistrées ; les revenus mensuels
          restent dans leur suivi dédié.
        </p>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Capital investi</th>
              <th>Valorisation</th>
              <th>Quantité</th>
              <th>Cours</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            ${rows.map(({ r, index, current }) => `
              <tr>
                <td>
                  ${esc(r.updated || "Non datée")}
                  ${current ? "<small> · Actuelle</small>" : ""}
                </td>

                <td>${money8(r.cost)}</td>
                <td>${money8(r.value)}</td>
                <td>${esc(r.quantity ?? "—")}</td>
                <td>${money8(r.marketPrice)}</td>

                <td>
                  <button data-edit-history89="${index}">
                    Modifier
                  </button>

                  ${current ? "" : `
                    <button data-delete-history89="${index}">
                      Supprimer
                    </button>
                  `}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `,
    );

    q("#back89").onclick = () => assets(type);

    dialog.querySelectorAll("[data-edit-history89]")
      .forEach((b) => {
        b.onclick = () => {
          editHistory89(i, type, +b.dataset.editHistory89);
        };
      });

    dialog.querySelectorAll("[data-delete-history89]")
      .forEach((b) => {
        b.onclick = () => {
          const index = +b.dataset.deleteHistory89;
          const row = a.snapshots89[index];

          if (!row) return;

          if (!confirm(
            "Supprimer définitivement la valorisation du " +
            (row.updated || "placement non daté") +
            " ?"
          )) return;

          a.snapshots89.splice(index, 1);

          persist();
          history89(i, type);
        };
      });
  }

  function editHistory89(i, type, index) {
    const a = data.assets[i];
    const current = index === -1;
    const r = current ? a : a.snapshots89[index];

    if (!r) return;

    show(
      "Modifier une valorisation — " + esc(a.name),
      `
        <button id="backHistory89">Retour</button>

        <p>
          Cette correction remplace la situation sélectionnée.
          Elle ne crée pas de nouvelle valorisation.
        </p>

        <form id="historyForm89" class="placement15">

          <label>
            Date de valorisation
            <input name="updated" type="date"
              value="${esc(r.updated || "")}" required>
          </label>

          <label>
            Valorisation (€)
            <input name="value" type="number"
              min="0" step="any"
              value="${esc(r.value ?? "")}" required>
          </label>

          <label>
            Capital investi (€)
            <input name="cost" type="number"
              min="0" step="any"
              value="${esc(r.cost ?? "")}">
          </label>

          ${r.type === "Liquidités" ? "" : `
            <label>
              Quantité
              <input name="quantity" type="number"
                min="0" step="any"
                value="${esc(r.quantity ?? "")}">
            </label>

            <label>
              Cours (€)
              <input name="marketPrice" type="number"
                min="0" step="any"
                value="${esc(r.marketPrice ?? "")}">
            </label>
          `}

          <button type="submit">
            Enregistrer la correction
          </button>

        </form>
      `,
    );

    q("#backHistory89").onclick = () => history89(i, type);

    q("#historyForm89").onsubmit = (e) => {
      e.preventDefault();

      const v = Object.fromEntries(new FormData(e.target));

      if (!date89(v.updated)) {
        return alert("Date de valorisation invalide.");
      }

      const otherDates = (a.snapshots89 || [])
        .filter((_, j) => j !== index)
        .map((row) => row.updated)
        .filter(date89);

      if (!current && date89(a.updated)) {
        otherDates.push(a.updated);
      }

      if (otherDates.includes(v.updated)) {
        return alert(
          "Une valorisation existe déjà à cette date."
        );
      }

      if (
        current &&
        otherDates.some((d) => d >= v.updated)
      ) {
        return alert(
          "La valorisation actuelle doit rester postérieure à l’historique."
        );
      }

      if (
        !current &&
        date89(a.updated) &&
        v.updated >= a.updated
      ) {
        return alert(
          "La date historique doit précéder la valorisation actuelle."
        );
      }

      const keys = [
        "value",
        "cost",
        "quantity",
        "marketPrice",
      ];

      if (
        v.value === "" ||
        keys.some((k) =>
          k in v &&
          v[k] !== "" &&
          (!valid(+v[k]) || +v[k] < 0)
        )
      ) {
        return alert("Vérifier les valeurs saisies.");
      }

      if (!confirmValuationDate89(v.updated)) return;

      const corrected = {
        ...r,
        updated: v.updated,
      };

      keys.forEach((k) => {
        if (k in v) corrected[k] = n(v[k]);
      });

      if (
        corrected.type !== "Liquidités" &&
        valid(corrected.quantity) &&
        valid(corrected.marketPrice)
      ) {
        corrected.value = Math.round(
          corrected.quantity * corrected.marketPrice * 100
        ) / 100;
      }

      if (current) {
        data.assets[i] = corrected;
      } else {
        a.snapshots89[index] = corrected;
      }

      persist();
      history89(i, type);
    };
  }
  function bind89(type) {
    dialog
      .querySelectorAll("[data-update89]")
      .forEach(
        (b) =>
          (b.onclick = () => editAsset(+b.dataset.update89, type, false, true)),
      );
    dialog
      .querySelectorAll("[data-history89]")
      .forEach(
        (b) => (b.onclick = () => history89(+b.dataset.history89, type)),
      );
  }
  function assets(type) {
    if (!type) return inventory();
    show(
      titles15[type] || type,
      `${gap15(type)}<div class="v14grid">${data.assets
        .map((a, i) => ({ a, i }))
        .filter(({ a }) => !type || a.type === type)
        .map(
          ({ a, i }) =>
            `<article><h3>${esc(a.name)}</h3><p>${money8(a.value)} · ${esc(a.updated || "À actualiser")}</p>${quote8(a)}<p>Performance totale sur 12 mois : ${valid(a.actualAnnualRate) ? a.actualAnnualRate.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " % · " + esc(a.actualRateDate || "date manquante") : "—"}</p>${(s.institutions.find((x) => x.id === a.institution)?.links || []).map((l) => link(l.url, l.label)).join(" ")}<button data-update89="${i}">Actualiser</button> <button data-asset="${i}">Modifier</button> <button data-history89="${i}">Historique</button> <button data-remove="${i}">Supprimer</button></article>`,
        )
        .join("")}</div>`,
    );
    if (typeof globalThis.mpOnboardingContinue === "function") {
  q("#v14close").textContent = "Retour";
    const phase = globalThis.mpOnboardingPhase;

  if (
    phase === "npdtAssets" ||
    phase === "rentAssets"
  ) {
    dialog.querySelectorAll(".v14grid article").forEach((card) => {
      const button = card.querySelector("[data-asset]");

      if (!button) return;

      const a = data.assets[Number(button.dataset.asset)];

      if (!a) return;

      const complete =
        Boolean(a.name?.trim()) &&
        valid(a.value) &&
        a.value >= 0 &&
        (
          phase === "npdtAssets" ||
          (
            valid(a.cost) &&
            a.cost >= 0 &&
            (
              a.value === 0 ||
              (
                valid(a.estimatedNetRate) &&
                a.estimatedNetRate >= -100
              )
            ) &&
            date89(a.updated)
          )
        );

      card.classList.add(
        "tutorial-block",
        complete
          ? "tutorial-complete"
          : "tutorial-incomplete"
      );
    });
  }

  q("#v14close").onclick = () => {
    const retour = globalThis.mpOnboardingBack;

    globalThis.mpOnboardingContinue = null;
    globalThis.mpOnboardingBack = null;
    globalThis.mpOnboardingPhase = null;

    dialog.close();
    retour?.();
  };

  const button = document.createElement("button");

  button.type = "button";
  button.textContent = "Continuer le tutoriel";

  button.onclick = () => {
    const continuer = globalThis.mpOnboardingContinue;

    globalThis.mpOnboardingContinue = null;
    globalThis.mpOnboardingBack = null;
    globalThis.mpOnboardingPhase = null;

    dialog.close();
    continuer?.();
  };

  dialog.append(button);
}
    bind89(type);
    if (q("#reserveGoals16")) q("#reserveGoals16").onclick = editReserve16;
    q("#add14").onclick = () => editAsset(-1, type);
    dialog
      .querySelectorAll("[data-asset]")
      .forEach((b) => (b.onclick = () => editAsset(+b.dataset.asset, type)));
    dialog.querySelectorAll("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          if (
            confirm("Supprimer ce placement et ses situations enregistrées ?")
          ) {
            data.assets.splice(+b.dataset.remove, 1);
            persist();
            assets(type);
          }
        }),
    );
  }
  function editAsset(i, type, inline = false, actualize = false) {
    const a = data.assets[i] || { type: type || "ETF" };
    const display = (title, body) => {
      if (!inline) return show(title, body);
      const root = q("#edit19");
      root.innerHTML =
        "<h3>" +
        title +
        '</h3><button type="button" id="cancel19">Annuler</button>' +
        body;
      q("#cancel19").onclick = () => root.replaceChildren();
      root.scrollIntoView({ block: "nearest" });
    };
    display(
      actualize ? "Actualiser — " + esc(a.name) : "Placement",
      form(
        field("Nom", "name", a.name) +
          `<label>Catégorie<select name="type">${types.map((t) => `<option ${t === a.type ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Établissement<select name="institution"><option value="">—</option>${s.institutions
            .filter((x) => !x.archived || x.id === a.institution)
            .map(
              (x) =>
                `<option value="${esc(x.id)}" ${a.institution === x.id ? "selected" : ""}>${esc(x.name)}</option>`,
            )
            .join("")}</select></label>` +
          field("Valeur actuelle (€)", "value", a.value ?? 0, "number") +
          field("Coût investi (€)", "cost", a.cost, "number") +
          field(
            "Rendement annuel net estimé (%)",
            "estimatedNetRate",
            a.estimatedNetRate,
            "number",
          ) +
          field(
            "Performance totale constatée sur 12 mois (%)",
            "actualAnnualRate",
            a.actualAnnualRate,
            "number",
          ) +
          field(
            "Fin de période de performance (12 mois)",
            "actualRateDate",
            a.actualRateDate,
            "date",
          ) +
          field("ISIN / référence", "reference", a.reference) +
          field("Enveloppe", "account", a.account) +
          field("Quantité", "quantity", a.quantity, "number") +
          field(
            "Prix d’achat unitaire (€), hors frais",
            "buyPrice",
            a.buyPrice,
            "number",
          ) +
          field(
            "Cours actuel (€), saisie manuelle",
            "marketPrice",
            a.marketPrice,
            "number",
          ) +
          field("Source du cours (HTTPS)", "quoteSource", a.quoteSource) +
          field("Date du cours", "quoteDate", a.quoteDate, "date") +
          field(
            "Date de valorisation",
            "updated",
            actualize ? today89() : a.updated,
            "date",
          ) +
          field("Unité de quantité", "unit", a.unit) +
          (s.institutions.find((x) => x.id === a.institution)?.links || [])
            .map((l) => link(l.url, l.label))
            .join(" "),
      ),
    );
    if (
  typeof globalThis.mpOnboardingContinue === "function" &&
  !inline
) {
  q("#v14close").textContent = "Retour";
  q("#v14close").onclick = () => assets(type);
}
    const f = q("#v14form");
f.classList.add("placement15");
f.elements.value.required = true;
f.elements.value.min = "0";
if (typeof globalThis.mpOnboardingContinue === "function") {
  const consigne = document.createElement("p");

  const valeur =
    type === "Immobilier"
      ? "la valorisation actuelle"
      : type === "Liquidités"
        ? "le solde actuel"
        : "la valeur actuelle";

  consigne.textContent =
    `Renseignez au minimum le nom et ${valeur} (€). ` +
    "Les autres informations pourront être renseignées ultérieurement.";

  if (globalThis.mpOnboardingPhase === "rentAssets") {
    consigne.textContent =
      `Complétez les champs « ${type === "Immobilier" ? "Capital investi" : "Coût investi"} (€) », « Rendement annuel net estimé (%) » et « ${actualize ? "Nouvelle date de valorisation" : "Date de valorisation"} ». Les autres informations peuvent rester inchangées.`;
  }

  consigne.style.fontWeight = "bold";

  f.before(consigne);
}
    if (actualize) {
      f.querySelector("button[type=submit]").textContent =
        "Enregistrer l’actualisation";
      f.elements.updated.required = true;
      f.elements.updated.closest("label").firstChild.textContent =
        "Nouvelle date de valorisation";
      f.elements.type.disabled = true;
      f.elements.name.readOnly = true;
    }
    const labels = {
      value: "Valeur actuelle (€)",
      cost: "Coût investi (€)",
      quantity: "Quantité",
      buyPrice: "Prix d’achat unitaire (€), hors frais",
      marketPrice: "Cours actuel (€), saisie manuelle",
      quoteDate: "Date du cours",
      quoteSource: "Source du cours (HTTPS)",
    };
    function adapt() {
      const t = f.elements.type.value;
      for (const el of f.querySelectorAll("input,select")) {
        const l = el.closest("label");
        if (!l) continue;
        const k = el.name;
        l.hidden =
          (t === "Liquidités" &&
            [
              "reference",
              "quantity",
              "buyPrice",
              "marketPrice",
              "quoteSource",
              "quoteDate",
              "unit",
            ].includes(k)) ||
          (k === "unit" && t !== "Autres");
        if (labels[k])
          l.firstChild.textContent =
            {
              Liquidités: { value: "Solde actuel (€)" },
              Immobilier: {
                value: "Valorisation actuelle (€)",
                cost: "Capital investi (€)",
                quantity: "Nombre de parts (si applicable)",
                buyPrice: "Prix d’achat par part hors frais (€)",
                marketPrice: "Valeur actuelle par part (€)",
                quoteDate: "Date du prix de la part",
                quoteSource: "Source du prix (HTTPS)",
              },
            }[t]?.[k] || labels[k];
      }
    }
    f.elements.type.onchange = adapt;
    adapt();
        const phase = globalThis.mpOnboardingPhase;

    if (
      phase === "npdtAssets" ||
      phase === "rentAssets"
    ) {
      const fields = [
        [
          f.elements.name,
          () => Boolean(f.elements.name.value.trim())
        ],
        [
          f.elements.value,
          () =>
            valid(f.elements.value.valueAsNumber) &&
            f.elements.value.valueAsNumber >= 0
        ]
      ];

      if (phase === "rentAssets") {
        fields.push(
          [
            f.elements.cost,
            () =>
              valid(f.elements.cost.valueAsNumber) &&
              f.elements.cost.valueAsNumber >= 0
          ],
          [
            f.elements.estimatedNetRate,
            () =>
              f.elements.value.valueAsNumber === 0 ||
              (
                valid(f.elements.estimatedNetRate.valueAsNumber) &&
                f.elements.estimatedNetRate.valueAsNumber >= -100
              )
          ],
          [
            f.elements.updated,
            () => date89(f.elements.updated.value)
          ]
        );
      }

      highlightTutorial(
        f,
        fields,
        [
          [
            f,
            () => fields.every(([, validate]) => validate())
          ]
        ]
      );
    }
    bind((v) => {
      if (actualize) v.type = a.type;
      if (
        !v.name.trim() ||
v.value === "" ||
        [v.value, v.cost, v.quantity, v.buyPrice, v.marketPrice].some(
          (x) => x !== "" && (!valid(+x) || +x < 0),
        )
      )
        return alert("Vérifier les valeurs.");
      if (
        v.estimatedNetRate !== "" &&
        (!valid(+v.estimatedNetRate) || +v.estimatedNetRate < -100)
      )
        return alert("Rendement annuel net invalide (minimum −100 %).");
      if (
        v.actualAnnualRate !== "" &&
        (!valid(+v.actualAnnualRate) ||
          +v.actualAnnualRate < -100 ||
          !date89(v.actualRateDate))
      )
        return alert(
          "Performance invalide : minimum −100 % et date de fin obligatoire.",
        );
      if (v.actualAnnualRate === "" && v.actualRateDate)
        return alert("Renseigner la performance ou effacer sa date.");
      const obj = {
        ...a,
        ...v,
        actualAnnualRate: n(v.actualAnnualRate),
        actualRateDate: v.actualRateDate || null,
        estimatedNetRate: n(v.estimatedNetRate),
        value: n(v.value),
        cost: n(v.cost),
        quantity: n(v.quantity),
        buyPrice: n(v.buyPrice),
        marketPrice: n(v.marketPrice),
      };
      if (
        obj.type !== "Liquidités" &&
        obj.marketPrice !== null &&
        obj.quantity !== null
      )
        obj.value = Math.round(obj.marketPrice * obj.quantity * 100) / 100;
           if (!confirmValuationDate89(v.updated)) return;
        if (i >= 0) {
        const dates = (a.snapshots89 || [])
          .map((r) => r.updated)
          .filter(date89);
        if (actualize) {
          if (
            !date89(v.updated) ||
            [a.updated, ...dates].filter(date89).some((d) => v.updated <= d)
          )
            return alert(
              "Choisir une date postérieure à toutes les situations enregistrées.",
            );
          obj.snapshots89 = [...(a.snapshots89 || []), snapshot89(a)];
        } else if (
          dates.length &&
          (!date89(v.updated) || dates.some((d) => v.updated <= d))
        )
          return alert(
            "La date doit rester postérieure aux situations historiques.",
          );
      }
      if (
        i >= 0 &&
        !actualize &&
        !replacement34(
          a,
          obj,
          [
            "value",
            "cost",
            "quantity",
            "updated",
            "name",
            "type",
            "institution",
            "reference",
            "account",
            "buyPrice",
            "marketPrice",
            "quoteSource",
            "quoteDate",
            "unit",
            "estimatedNetRate",
            "actualAnnualRate",
            "actualRateDate",
          ],
          "Placement : " + a.name,
        )
      )
        return;
      if (i < 0) data.assets.push(obj);
      else data.assets[i] = obj;
      persist();
      assets(type);
    });
  }
  function calculate(v) {
    return finance15.calc(v);
  }
  const month = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };
  let selected = month();
  const globalShow14 = show;
  /** Calcule la rente disponible à partir des six écarts communs. */
  function getAvailableRent(source = data) {
    const categories = [
      "Liquidités",
      "Immobilier",
      "ETF",
      "Actions",
      "Crypto",
      "Autres",
    ];
    const details = categories.map((type) => ({
      type,
      label: titles15[type],
      gap: getPatrimonialSummary(type, source).gap,
    }));
    const complete = details.every((item) => valid(item.gap));
    const total = complete
      ? Math.round(details.reduce((sum, item) => sum + item.gap, 0) * 100) / 100
      : null;
    return { details, total: valid(total) ? total : null };
  }

  function getReinvestOrCompensate(source = data) {
    const wanted = data.strategy?.wanted;
    const gaps = getAvailableRent(source)
      .details.filter((item) => item.type !== "Liquidités")
      .map((item) => item.gap);
    if (!valid(wanted) || wanted < 0 || !gaps.every(valid)) return null;
    return (
      Math.round((gaps.reduce((sum, gap) => sum + gap, 0) - wanted) * 100) / 100
    );
  }

  function getCapitalToPreserve(source = data) {
    const capitals = ["Immobilier", "ETF", "Actions", "Crypto", "Autres"].map(
      (type) => getInvestedCapital(type, source),
    );
    if (!capitals.every(valid)) return null;
    const total =
      Math.round(capitals.reduce((sum, capital) => sum + capital, 0) * 100) /
      100;
    return valid(total) ? total : null;
  }

  // Interface commune des calculs patrimoniaux.
  globalThis.mpPatrimonial = Object.freeze({
    getPatrimonialSummary,
    getAvailableRent,
    getCapitalToPreserve,
    getReinvestOrCompensate,
  });

  /** Affiche le calcul transparent de la rente disponible. */
  function rente() {
    const history = globalThis.patrimoineHistory;
    const info = history.label(data);
    const { details, total } = getAvailableRent(history.view(data));
    const advisedRent = globalThis.mpCalculateAdvisedRent?.();
    const color = (value) =>
      value < 0 ? "#ff7777" : value > 0 ? "#42dda0" : "inherit";
    const signedMoney = (value) =>
      valid(value) ? `${value > 0 ? "+" : ""}${money8(value)}` : "—";
    const rows = details
      .map(
        (item) => `
        <tr><td>${esc(item.label)}</td>
            <td style="text-align:right;color:${color(item.gap)}">${signedMoney(item.gap)}</td></tr>
    `,
      )
      .join("");
    const formula = [
      "Écart à l’objectif du Matelas de sécurité",
      "Écart à l’objectif Immobilier / SCPI",
      "Écart à l’objectif ETF",
      "Écart à l’objectif Autres actions",
      "Écart à l’objectif Cryptomonnaies",
      "Écart à l’objectif Actifs alternatifs",
    ].join(" + ");
    const application = details.every((item) => valid(item.gap))
      ? details
          .map((item, index) => {
            const amount = Math.abs(item.gap).toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            if (index === 0) return item.gap < 0 ? `−${amount}` : amount;
            return item.gap < 0 ? ` − ${amount}` : ` + ${amount}`;
          })
          .join("")
      : "—";
    show('Mon Excédent disponible OU ma Rente i', 
      `
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px"><strong style="color:${info.color}">${info.text}</strong><button type="button" id="rentToday812">Aujourd’hui</button><button type="button" id="rentLatest812">Dernière actualisation</button></div>
        <h3>Détail du calcul</h3>
        <table><thead><tr><th>Rubrique patrimoniale</th><th>Écart à l’objectif</th></tr></thead>
            <tbody>${rows}</tbody></table>
        <h3>Formule de calcul</h3><p>${formula}</p>
        <h3>Application numérique</h3><p>${application}</p><hr>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;text-align:center">

    <div>
        <h3>Excédent disponible</h3>
        <h2 style="color:${color(total)}">${money8(total)}</h2>
        <small>Excédent patrimonial</small>
    </div>

    <div>
        <h3 style="color:var(--blue)">Rente i</h3>
        <h2 style="color:${valid(advisedRent) ? (advisedRent > 0 ? '#B77CFF' : '#ff7777') : 'inherit'};font-size:36px">
            ${valid(advisedRent) ? Math.floor(advisedRent).toLocaleString('fr-FR') + ' €/mois' : '—'}
        </h2>
        <small>Maximum estimé sur 12 mois</small>
    </div>

</div>
    `,
    );
    q("#rentToday812").onclick = () => {
      history.selectToday(true);
      render();
      rente();
    };
    q("#rentLatest812").onclick = () => {
      history.selectToday(false);
      render();
      rente();
    };
  }
  function policy(root) {
    const show = root
        ? (t, b) => {
            root.innerHTML = `<h3>${esc(t)}</h3>${b}`;
          }
        : globalShow14,
      bind = (fn) => {
        (root || dialog).querySelector("#v14form").onsubmit = (e) => {
          e.preventDefault();
          fn(Object.fromEntries(new FormData(e.target)));
        };
      };
    const p = s.policy || {};
    show(
      "Préservation du capital",
      form(
        field("Capital de référence (€)", "reference", p.reference, "number") +
          field("Mois de référence", "start", p.start, "month") +
          field("Inflation annuelle (%)", "inflation", p.inflation, "number") +
          field("Marge annuelle (%)", "margin", p.margin, "number") +
          `<label>Apports externes par mois (AAAA-MM | montant)<textarea name="flows">${esc(
            Object.entries(s.flows || {})
              .map(([m, a]) => m + " | " + a)
              .join("\n"),
          )}</textarea></label>`,
      ),
    );
    bind((v) => {
      const p = {
        reference: n(v.reference),
        start: v.start,
        inflation: n(v.inflation),
        margin: n(v.margin),
      };
      const flows = {};
      for (const line of v.flows.split("\n").filter((x) => x.trim())) {
        const [m, a] = line.split("|").map((x) => x.trim());
        if (
          !/^\d{4}-(0[1-9]|1[0-2])$/.test(m) ||
          !a ||
          !valid(+a) ||
          +a < 0 ||
          m in flows
        )
          return alert("Apport invalide ou mois en double");
        flows[m] = +a;
      }
      if (finance15.target(p, p.start, flows) === null)
        return alert("Paramètres incomplets ou invalides");
      s.policy = p;
      s.flows = flows;
      persist();
      rente(root);
    });
  }
  function download(name, content, type) {
    const u = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function backup() {
    const ui = globalThis.mpSection?.(null, "v14close");
    const dialog = ui?.root || document.getElementById("workspace14");
    const q = (x) => dialog.querySelector(x);
    const show =
      ui?.show ||
      ((title, body) => {
        dialog.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="v14close">Fermer</button></div>${body}`;
        q("#v14close").onclick = () => dialog.close();
        if (!dialog.open) dialog.showModal();
      });
    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });
        const dossierPseudo = (data.pseudo || "").trim();

    show(
      "Gestion de mon dossier",
      `
      <div class="dossier-actions">

        <section class="dossier-action-card">

          <h3>Exporter mon dossier</h3>

          <p>
            Conservez vos données et votre historique
            pour poursuivre votre suivi patrimonial.
          </p>

          <button id="json14"
            ${dossierPseudo ? "" : "disabled"}>
            ${dossierPseudo
              ? `Exporter le dossier ${esc(dossierPseudo)}`
              : "Exporter mon dossier"}
          </button>

                    <small class="dossier-create-hint"
            ${dossierPseudo ? "hidden" : ""}>
            Créez ou importez d'abord votre dossier.
          </small>

          <small>
            Le fichier exporté n'est pas protégé
            par un mot de passe.
          </small>

        </section>

        <section class="dossier-action-card">

          <h3>Actualiser un dossier</h3>

          <p>
            Importez un dossier précédemment exporté
            pour retrouver vos données et continuer
            à travailler dessus.
          </p>

          <button id="chooseDossier14" type="button">
            Importer un dossier
          </button>

          <input id="import14"
            type="file"
            accept=".json,application/json"
            hidden>

        </section>

      </div>

      <details class="dossier-options dossier-csv">

        <summary>Exportation CSV</summary>

        <button id="csv14">
          Exporter les placements CSV
        </button>

      </details>
      `,
    );

    q("#chooseDossier14").onclick = () => {
      q("#import14").click();
    };
    q("#json14").onclick = () => {
  const pseudo =
    (data.pseudo || "")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_") || "SansPseudo";

  const date = new Date().toLocaleDateString("sv-SE");

  download(
    `MonPatrimoine_${pseudo}_${date}.json`,
    JSON.stringify(data, null, 2),
    "application/json",
  );
};
    q("#csv14").onclick = () => {
      const cell = (x) =>
        '"' +
        String(x ?? "")
          .replace(/^[=+@-]/, "'$&")
          .replaceAll('"', '""') +
        '"';
      download(
        "placements.csv",
        "\ufeff" +
          [
            ["Nom", "Catégorie", "Valeur", "Coût"],
            ...data.assets.map((a) => [a.name, a.type, a.value, a.cost]),
          ]
            .map((r) => r.map(cell).join(";"))
            .join("\n"),
        "text/csv",
      );
    };
        q("#import14").onchange = async (e) => {
      const file = e.target.files[0];

      if (!file) return;

      try {
        const x = JSON.parse(await file.text());

        mpBackup23.validate(x);

        const importedPseudo =
          (x.pseudo || "").trim() || "Sans pseudo";

        const currentPseudo =
          (data.pseudo || "").trim();

        const message = currentPseudo
          ? `Actualiser le dossier « ${importedPseudo} » ?\n\n` +
            `Les données actuellement ouvertes seront remplacées ` +
            `par celles du fichier importé.\n\n` +
            `Pensez à exporter votre dossier actuel si vous ` +
            `souhaitez conserver ses dernières modifications.`
          : `Importer le dossier « ${importedPseudo} » ` +
            `pour poursuivre votre suivi patrimonial ?`;

        if (!confirm(message)) return;

        mpBackup23.restore(localStorage, key, x);

        location.reload();

      } catch (err) {
        alert(
          "Importation impossible : " +
          (err.message || "fichier inaccessible")
        );
      } finally {
        e.target.value = "";
      }
    };
  }

  const nav = document.querySelector("nav");
  function add(label, fn) {
    const a = document.createElement("a");
    a.href = "#";
    a.textContent = label;
    a.onclick = (e) => {
      e.preventDefault();
      fn();
    };
    nav.append(a);
  }
  globalThis.mpOnboardingPortfolio = Object.freeze({
  institutions,
  inventory,
  assets,
  editAsset,
  editReserve16,
});
  add("Mes établissements", institutions);
  add("Actifs alternatifs", () => assets("Autres"));
  add("Sauvegarder / Restaurer", backup);
  const mapping = {
    ETF: "ETF",
    Actions: "Actions",
    Cryptomonnaies: "Crypto",
    "Immobilier / SCPI": "Immobilier",
    "Épargne & Liquidités": "Liquidités",
  };
  nav.querySelectorAll("a").forEach((a) => {
    const t = a.textContent.trim();
    if (mapping[t])
      a.onclick = (e) => {
        e.preventDefault();
        assets(mapping[t]);
      };
    if (t === "Ma rente patrimoniale")
      a.onclick = (e) => {
        e.preventDefault();
        rente();
      };
  });
  $("details").onclick = () => assets();
  $("export").onclick = backup;
  $("rent").onclick = () => rente();
  // Preserve institution metadata by routing asset editing through the new workspace.
  const previous = $("edit").onclick;
  $("edit").onclick = () => {
    show(
      "Paramètres",
      `<button id="legacy14">Paramètres financiers V13</button> <button id="assets14">Placements</button> <button id="inst14">Établissements</button>`,
    );
    q("#legacy14").onclick = () => {
      dialog.close();
      previous();
    };
    q("#assets14").onclick = () => assets();
    q("#inst14").onclick = institutions();
  };
})();
