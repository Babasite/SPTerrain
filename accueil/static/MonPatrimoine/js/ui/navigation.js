(() => {
  const nav = document.querySelector("aside nav");
  const norm = (s) => s.trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ");

  const old = new Map(
    [...nav.querySelectorAll("a")].map((a) => [norm(a.textContent), a]),
  );

  old.set("Inventaire du patrimoine", document.getElementById("details"));

  const order = [
    ["Vue d'ensemble", "Vue d'ensemble"],
    ["Ma stratégie", "Ma stratégie"],
    ["Matelas de sécurité", "Épargne & Liquidités"],
    ["Immobilier / SCPI", "Immobilier / SCPI"],
    ["ETF", "ETF"],
    ["Autres actions", "Actions"],
    ["Cryptomonnaies", "Cryptomonnaies"],
    ["Actifs alternatifs", "Actifs alternatifs"],
    ["Simulateur de future rente", "Simulateur de rente"],
    ["Excédent disponible / Rente i", "Ma rente patrimoniale"],
    ["Sauvegarder / Restaurer", "Sauvegarder / Restaurer"],
  ];

  const strategy = [
    "Ma stratégie",
    "Rééquilibrage",
    "Radar boursier",
    "Mes établissements",
    "Frais et fiscalité",
    "Bilan & Objectifs",
    "Objectifs personnalisés",
    "Suivi & Rapports",
    "Rentabilité cumulée",
    "Inventaire du patrimoine",
    "Calendrier patrimonial",
    "Notifications",
    "Simulateurs avancés",
    "Stress test",
  ];

  const groups = {
    "Sauvegarder / Restaurer": [
      ["Mon dossier personnalisé", ["Mon dossier personnalisé"]],
      [
        "Sauvegardes et échanges",
        ["Sauvegarder / Restaurer", "Importer CSV", "Sauvegarde chiffrée"],
      ],
      ["Documents", ["Documents", "Documents locaux"]],
    ],
  };

  const used = new Set([
    ...order.map((x) => x[1]),
    ...strategy,
    ...Object.values(groups).flatMap((g) => g.flatMap((x) => x[1])),
  ]);

  const missing = [...used].filter((k) => !old.get(k));

  if (missing.length) {
    console.error("Navigation : entrées manquantes", missing);
    return;
  }

  const extra = [...old.keys()].filter(
    (k) =>
      !used.has(k) &&
      ![
        "Analyse patrimoniale",
        "Rapports des clôtures",
        "Actualiser mon patrimoine",
        "Lissage de la rente",
      ].includes(k),
  );

  if (extra.length)
    groups["Sauvegarder / Restaurer"].push(["Autres outils", extra]);

  const hub = document.createElement("dialog");
  hub.id = "navigation14";
  document.body.append(hub);

  function launch(key, from) {
    if (from?.open) from.close();
    old.get(key).click();
  }

  function button(key, from, label = key) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.dataset.original = key;
    b.onclick = () => launch(key, from);
    return b;
  }

   function openGroup(title) {
    if (title === "Sauvegarder / Restaurer") {

      hub.replaceChildren();
      hub.classList.add("unified17");

      const head = document.createElement("div");
      head.className = "v14head";

      const h = document.createElement("h2");
      h.textContent = "Mon dossier";

      const close = document.createElement("button");
      close.textContent = "Fermer";
      close.onclick = () => hub.close();

      head.append(h, close);
      hub.append(head);

      // Création d'une section avec son outil existant.
      function createSection(key) {

        const section = document.createElement("section");

        section.className = "unified17section";
        section.dataset.panel22 = key;

        globalThis.mpWithSection(
          section,
          () => old.get(key).click()
        );

        return section;
      }

      // Bloc supérieur : dossier personnalisé.
      const profile = createSection(
        "Mon dossier personnalisé"
      );

      profile.classList.add("dossier-profile");

      hub.append(profile);

      // Bloc principal : exportation et actualisation.
      const main = createSection(
        "Sauvegarder / Restaurer"
      );

      main.classList.add("dossier-main");

      hub.append(main);

      // Options avancées, fermées par défaut.
      const advanced = document.createElement("details");

      advanced.className = "dossier-options dossier-advanced";

      const summary = document.createElement("summary");

      summary.textContent = "Options avancées";

      advanced.append(summary);

      const advancedContent = document.createElement("div");

      advancedContent.className = "dossier-advanced-content";

      advanced.append(advancedContent);

      hub.append(advanced);

      // Déplacer l'exportation CSV existante.
      const csv = main.querySelector(".dossier-csv");

      if (csv) {
        advancedContent.append(csv);
      }

      // Conserver les autres outils existants.
      for (const [heading, keys] of groups[title]) {

        const group = document.createElement("div");

        group.className = "unified17group";

        for (const key of keys) {

          if (
            key === "Mon dossier personnalisé" ||
            key === "Sauvegarder / Restaurer"
          ) continue;

          group.append(createSection(key));
        }

        if (group.children.length) {
          advancedContent.append(group);
        }
      }

      // Synchroniser le pseudo et la réinitialisation.
      function syncDossier() {

        const pseudo = (data.pseudo || "").trim();

        const exportButton = main.querySelector("#json14");

        if (exportButton) {

          exportButton.disabled = !pseudo;

          exportButton.textContent = pseudo
            ? `Exporter le dossier ${pseudo}`
            : "Exporter mon dossier";
        }

        const hint = main.querySelector(".dossier-create-hint");

        if (hint) {
          hint.hidden = Boolean(pseudo);
        }

        // Retirer l'ancien bouton de réinitialisation
        // avant de déplacer sa version actualisée.
        advancedContent
          .querySelector(".dossier-reset")
          ?.remove();

        const reset = profile.querySelector(".dossier-reset");

        if (reset) {
          advancedContent.append(reset);
        }
      }

      profile.addEventListener(
        "mp:dossier-updated",
        syncDossier
      );

      syncDossier();

      hub.showModal();

      return;
    }

    hub.classList.remove("unified17");
    hub.replaceChildren();

    const head = document.createElement("div");
    head.className = "v14head";

    const h = document.createElement("h2");
    h.textContent = title;

    const close = document.createElement("button");
    close.textContent = "Fermer";
    close.onclick = () => hub.close();

    head.append(h, close);
    hub.append(head);

    for (const [heading, keys] of groups[title]) {
      const section = document.createElement("section");

      if (groups[title].length > 1) {
        const h3 = document.createElement("h3");
        h3.textContent = heading;
        section.append(h3);
      }

      const grid = document.createElement("div");
      grid.className = "navigation14grid";

      for (const key of keys)
        grid.append(
          button(
            key,
            hub,
            key === "Simulateur de rente" ? "Simulateur de future rente" : key,
          ),
        );

      section.append(grid);
      hub.append(section);
    }

    hub.showModal();
  }

  const sd = document.getElementById("strategyDialog");

  const tools = document.createElement("div");
  tools.className = "navigation14grid";
  tools.id = "strategyTools14";

  const objectiveButton = document.createElement("button");
  objectiveButton.type = "button";
  objectiveButton.textContent = "Mon objectif";

  objectiveButton.onclick = () => {
    sd.close();
    document.getElementById("objectiveDialog").showModal();
  };

  tools.append(objectiveButton);

  const objectiveBirth = document.getElementById("objectiveBirth");
  const objectiveLifeAge = document.getElementById("objectiveLifeAge");
  const objectiveChildren = document.getElementById("objectiveChildren");
  const objectiveInheritance = document.getElementById("objectiveInheritance");
  const objectiveYears = document.getElementById("objectiveYears");

  function updateObjectiveAge() {
    const birth = new Date(objectiveBirth.value + "T00:00:00");
    const today = new Date();
    const ageDisplay = document.getElementById("objectiveAge");

    if (isNaN(birth.getTime()) || birth > today) {
      ageDisplay.textContent = "";
      return;
    }

    let age = today.getFullYear() - birth.getFullYear();

    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) {
      age--;
    }

    ageDisplay.textContent = `— ${age} ans`;
  }

  // Charger les données enregistrées.
  objectiveBirth.value = data.lifeObjective.birth ?? "";
  objectiveLifeAge.value = data.lifeObjective.lifeAge ?? 101;
  objectiveChildren.value = data.lifeObjective.children ?? "";
  objectiveInheritance.value = data.lifeObjective.inheritance ?? "";

  // Sauvegarder les modifications.
  for (const [field, input] of [
    ["birth", objectiveBirth],
    ["lifeAge", objectiveLifeAge],
    ["children", objectiveChildren],
    ["inheritance", objectiveInheritance],
  ]) {
    input.addEventListener("change", () => {
      if (
        !input.checkValidity() ||
        (field === "lifeAge" && input.value === "") ||
        (field === "birth" &&
          input.value &&
          new Date(input.value + "T00:00:00") > new Date())
      ) {
        input.value = data.lifeObjective[field] ?? "";
        updateObjectiveAge();
        return;
      }

      data.lifeObjective[field] =
        input.value === ""
          ? null
          : field === "birth"
            ? input.value
            : Number(input.value);

      save();
      updateObjectiveAge();
      render();
    });
  }

  // Calculer le résultat dès le chargement de la page.
  updateObjectiveAge();

    // Accès privilégié aux établissements sous l'inflation.
  const institutionsButton = button("Mes établissements", sd);

  institutionsButton.id = "strategyInstitutionsButton";

  sd.querySelector('label[for="strategyInflation"]')
    .after(institutionsButton);

  // Autres outils de la stratégie patrimoniale.
  for (const key of strategy.slice(1)) {
    if (key !== "Mes établissements") {
      tools.append(button(key, sd));
    }
  }

  sd.querySelector(".strategy-layout").after(tools);

  const archive = document.createElement("div");
  archive.hidden = true;
  archive.id = "oldNavigation14";

  for (const a of nav.querySelectorAll("a")) archive.append(a);

  nav.append(archive);

  document.getElementById("details").style.display = "none";

  for (const [label, key] of order) {
    const a = document.createElement("a");
    a.href = old.get(key).getAttribute("href") || "#";

    const icon = old.get(key).querySelector("svg");

    if (key === "Sauvegarder / Restaurer")
  a.insertAdjacentHTML(
    "beforeend",
    `<svg class="ui-icon" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/>
      <path d="M3 10h18"/>
    </svg>`,
  );
else if (icon) a.append(icon.cloneNode(true));
    else if (key === "Actifs alternatifs")
      a.insertAdjacentHTML(
        "beforeend",
        '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 15l3-7h12l3 7zM2 19h20"/></svg>',
      );

    a.append(
      document.createTextNode(
        " " +
          (label === "Sauvegarder / Restaurer"
                        ? "Mon dossier"
            : label),
      ),
    );

    a.onclick = (e) => {
      e.preventDefault();

      if (groups[label]) openGroup(label);
      else launch(key);
    };

    nav.append(a);
  }

  // Guide d'utilisation
  const guideLink = document.createElement("a");
  guideLink.classList.add("guide-animation");
  guideLink.href = "guide.html";
  guideLink.target = "_blank";
  guideLink.rel = "noopener noreferrer";

  guideLink.innerHTML = `
    <svg class="ui-icon" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 11v5"/>
      <path d="M12 8h.01"/>
    </svg>
    Guide d'utilisation
  `;

  nav.append(guideLink);
    // Message d'information en mode test.
  if (demoMode) {
    const subtitle = document.getElementById("dashboardSubtitle");

    if (subtitle) {
      subtitle.innerHTML = `
        <strong style="color: #fbbf24;">TEST :</strong>
        Rendez-vous dans
        <a href="#" id="testDossierLink"
          style="color: #60a5fa; font-weight: 600; text-decoration: underline;">
          Mon dossier
        </a>
        pour travailler sur votre propre patrimoine.
      `;

      document.getElementById("testDossierLink").onclick = (e) => {
        e.preventDefault();
        openGroup("Sauvegarder / Restaurer");
      };
    }
  }

        // Création directe d'un dossier après la sortie du mode test.
  if (
    !demoMode &&
    sessionStorage.getItem("mon-patrimoine-create-dossier") === "1"
  ) {
    launch("Mon dossier personnalisé");
    return;
  }

  // Accueil après la sortie du mode test ou une réinitialisation.
  if (
    !demoMode &&
    sessionStorage.getItem("mon-patrimoine-onboarding") === "1"
  ) {
    sessionStorage.removeItem("mon-patrimoine-onboarding");

    const hasDossier = Boolean((data.pseudo || "").trim());

    const welcome = document.createElement("dialog");
    welcome.id = "onboardingDialog";

    welcome.innerHTML = `
      <div class="v14head">
        <h2>Mon dossier personnalisé</h2>
      </div>

      <p>Bienvenue dans Mon Patrimoine.</p>

           ${
        hasDossier
          ? `<p>Votre dossier personnalisé est déjà enregistré
             dans ce navigateur.</p>
             <p>Vous pouvez reprendre votre dossier
             ou importer un dossier précédemment exporté.</p>`
          : `<p>Vous pouvez créer votre dossier personnalisé
             ou importer un dossier existant pour poursuivre
             votre suivi patrimonial.</p>`
      }

      <div class="navigation14grid">
        <button id="createDossier">
          ${hasDossier ? "Reprendre mon dossier" : "Créer mon dossier"}
        </button>

        <button id="restoreDossier">
                  Actualiser un dossier 
        </button>
      </div>
    `;

    document.body.append(welcome);

    welcome.querySelector("#createDossier").onclick = () => {
      welcome.close();

      if (!hasDossier) {
        sessionStorage.setItem(
          "mon-patrimoine-create-dossier", "1"
        );

        launch("Mon dossier personnalisé");
      }
    };

    welcome.querySelector("#restoreDossier").onclick = () => {
      welcome.close();
      openGroup("Sauvegarder / Restaurer");
    };

    welcome.showModal();
  }
})();