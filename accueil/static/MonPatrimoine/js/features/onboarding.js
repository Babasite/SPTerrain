(() => {
  const questions = [
    {
      type: "Immobilier",
      question: "Possédez-vous des biens immobiliers ou des SCPI ?",
      exemples: "Résidence principale, résidence secondaire, immobilier locatif, SCPI…",
      consigne: "Renseignez au minimum le nom et la valorisation actuelle (€) de chaque bien ou placement."
    },
    {
      type: "Liquidités",
      question: "Disposez-vous d'une épargne de précaution ou de liquidités ?",
      exemples: "Livret A, LEP, LDDS, comptes courants, comptes à terme…",
      consigne: "Renseignez au minimum le nom et le solde actuel (€) de chaque compte."
    },
    {
      type: "ETF",
      question: "Possédez-vous des ETF ?",
      exemples: "ETF World, S&P 500, CAC 40…",
      consigne: "Renseignez au minimum le nom et la valeur actuelle (€) de chaque placement."
    },
    {
      type: "Actions",
      question: "Possédez-vous d'autres actions ?",
      exemples: "Actions détenues sur un PEA, un CTO…",
      consigne: "Renseignez au minimum le nom et la valeur actuelle (€) de chaque placement."
    },
    {
      type: "Crypto",
      question: "Possédez-vous des cryptomonnaies ?",
      exemples: "Bitcoin, Ethereum…",
      consigne: "Renseignez au minimum le nom et la valeur actuelle (€) de chaque cryptomonnaie."
    },
    {
      type: "Autres",
      question: "Possédez-vous d'autres actifs patrimoniaux ?",
      exemples: "Or, argent, obligations, private equity…",
      consigne: "Renseignez au minimum le nom et la valeur actuelle (€) de chaque actif."
    }
  ];

  let currentStep = 0;
  let rentStep = 0;

  const dialog = document.createElement("dialog");
  dialog.id = "onboardingQuestions";
  document.body.append(dialog);
    // Mise en évidence des champs pendant le tutoriel.
  globalThis.mpTutorialHighlight = (
    root,
    fields,
    blocks = []
  ) => {
    const paint = (element, complete) => {
      if (!element) return;

      element.classList.toggle(
        "tutorial-complete",
        Boolean(complete)
      );

      element.classList.toggle(
        "tutorial-incomplete",
        !complete
      );
    };

    const update = () => {
      fields.forEach(([element, validate]) => {
        paint(element, validate());
      });

      blocks.forEach(([element, validate]) => {
        paint(element, validate());
      });
    };

    root.addEventListener("input", update);
    root.addEventListener("change", update);

    update();

    return () => {
      root.removeEventListener("input", update);
      root.removeEventListener("change", update);

      [...fields, ...blocks].forEach(([element]) => {
        element?.classList.remove(
          "tutorial-complete",
          "tutorial-incomplete"
        );
      });
    };
  };

    function showQuestion() {
    const item = questions[currentStep];

    const investmentCount = data.assets.filter(
      (a) => a.type === item.type
    ).length;

    const investmentLabel =
      investmentCount === 0
        ? "Aucun investissement renseigné"
        : investmentCount === 1
          ? "Vous avez 1 investissement renseigné"
          : `Vous avez ${investmentCount} investissements renseignés`;

    dialog.innerHTML = `
      <div class="v14head">
        <h2>Constitution de mon patrimoine</h2>

        <div>
          <button id="backOnboarding">Retour</button>
          <button id="quitOnboarding">Quitter</button>
        </div>
      </div>

      <p>Catégorie ${currentStep + 1} sur ${questions.length}</p>

            <div class="onboarding-question-row">
        <h3>${item.question}</h3>

        <span class="onboarding-investment-badge ${investmentCount > 0 ? "has-investments" : "no-investments"}">
          ${investmentLabel}
        </span>
      </div>

      <p>${item.exemples}</p>
      <p><strong>${item.consigne}</strong></p>

      <p>Les autres informations pourront être
      renseignées ultérieurement.</p>

      <div class="navigation14grid">
        <button id="onboardingYes">Oui</button>
        <button id="onboardingNo">Non</button>
        <button id="onboardingLater">Plus tard</button>
      </div>
    `;

    dialog.querySelector("#quitOnboarding").onclick = () => {
      dialog.close();
    };

    dialog.querySelector("#backOnboarding").onclick = () => {
      if (currentStep > 0) {
        currentStep--;
        showQuestion();
      } else {
        dialog.close();
        globalThis.mpStartOnboarding();
      }
    };

    dialog.querySelector("#onboardingNo").onclick = nextQuestion;

    dialog.querySelector("#onboardingLater").onclick = nextQuestion;

    dialog.querySelector("#onboardingYes").onclick = () => {
      dialog.close();

            globalThis.mpOnboardingPhase = "npdtAssets";

      globalThis.mpOnboardingContinue = () => {
        globalThis.mpOnboardingContinue = null;
        nextQuestion();
      };

      globalThis.mpOnboardingBack = showQuestion;

      globalThis.mpOnboardingPortfolio.assets(item.type);
    };

    if (!dialog.open) dialog.showModal();
  }

  function nextQuestion() {
    currentStep++;

    if (currentStep < questions.length) {
      showQuestion();
    } else {
      showDebtQuestion();
    }
  }

  function showDebtQuestion() {
    dialog.innerHTML = `
      <div class="v14head">
        <h2>Détermination de mon patrimoine net</h2>

        <div>
          <button id="backDebt">Retour</button>
          <button id="quitOnboarding">Quitter</button>
        </div>
      </div>

      <h3>Avez-vous des crédits ou des dettes en cours ?</h3>

      <p>Crédit immobilier, crédit automobile,
      crédit à la consommation, autres dettes…</p>

      <p>Renseignez uniquement le montant total
      du capital restant dû, et non le montant
      initialement emprunté.</p>

      <p><strong>Patrimoine net = Patrimoine brut − Dettes</strong></p>

      <div class="navigation14grid">
        <button id="debtYes">Oui</button>
        <button id="debtNo">Non</button>
      </div>
    `;

    dialog.querySelector("#quitOnboarding").onclick = () => {
      dialog.close();
    };

    dialog.querySelector("#backDebt").onclick = () => {
      currentStep = questions.length - 1;
      showQuestion();
    };

    dialog.querySelector("#debtYes").onclick = () => {
      dialog.close();

      globalThis.mpOnboardingContinue = showNpdtResult;
      globalThis.mpOnboardingBack = showDebtQuestion;

      globalThis.mpOnboardingPortfolio.inventory();
    };

    dialog.querySelector("#debtNo").onclick = () => {
      if (
        (data.debt ?? 0) !== 0 &&
        !confirm(
          "Confirmez-vous que votre capital restant dû est désormais de 0 € ?"
        )
      ) return;

      data.debt = 0;

      save();
      showNpdtResult();
    };

    if (!dialog.open) dialog.showModal();
  }

  function showNpdtResult() {
    render();

    const result = document
      .getElementById("objectiveMonthly")
      .textContent.trim();

    const available = result !== "" && result !== "—";

    dialog.innerHTML = `
      <div class="v14head">
        <h2>Ma Rente npdt</h2>
      </div>

      ${available
        ? `
          <p>Votre Rente npdt estimée est de :</p>

          <h2 id="onboardingNpdtAmount"></h2>

          <p>Cette estimation reprend le résultat du tableau
          de bord, y compris une éventuelle simulation active.</p>
        `
        : `
          <p>Votre Rente npdt ne peut pas encore être calculée.</p>

          <p>Vérifiez votre date de naissance,
          votre âge estimé de fin de vie
          et la valorisation de vos actifs.</p>
        `
      }

      <div class="navigation14grid">
        <button id="backNpdt">Retour</button>

        <button id="viewNpdt">
          Accéder au tableau de bord
        </button>

        <button id="continueRenteI">
          Découvrir ma Rente i
        </button>
      </div>
    `;

    if (available) {
      dialog.querySelector("#onboardingNpdtAmount").textContent =
        result;
    }

    dialog.querySelector("#backNpdt").onclick =
      showDebtQuestion;

    dialog.querySelector("#viewNpdt").onclick = () => {
      dialog.close();
    };

    dialog.querySelector("#continueRenteI").onclick =
      showRenteIIntro;

    if (!dialog.open) dialog.showModal();
  }

  // ==================================================
  // DEUXIÈME PARTIE DU TUTORIEL : RENTE i
  // ==================================================

  const validNumber = Number.isFinite;

  const validDate = (v) =>
    typeof v === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    Number.isFinite(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v;

  const missingAsset = (a) =>
    !validNumber(a.value) ||
    !validNumber(a.cost) ||
    (
      a.value !== 0 &&
      (
        !validNumber(a.estimatedNetRate) ||
        a.estimatedNetRate < -100
      )
    ) ||
    !validDate(a.updated);

  function showPanel(
    title,
    body,
    back,
    next,
    label = "Continuer le tutoriel"
  ) {
    dialog.innerHTML = `
      <div class="v14head">
        <h2>${title}</h2>

        <button id="quitRent">Quitter</button>
      </div>

      ${body}

      <div class="navigation14grid">
        <button id="backRent">Retour</button>

        <button id="nextRent">${label}</button>
      </div>
    `;

    dialog.querySelector("#quitRent").onclick = () => {
      dialog.close();
    };

    dialog.querySelector("#backRent").onclick = back;

    dialog.querySelector("#nextRent").onclick = next;

    if (!dialog.open) dialog.showModal();
  }

  function openPortfolio(type, back, next, phase) {
    dialog.close();

    globalThis.mpOnboardingPhase = phase;
    globalThis.mpOnboardingBack = back;
    globalThis.mpOnboardingContinue = next;

    globalThis.mpOnboardingPortfolio.assets(type);
  }

  function showRenteIIntro() {
    showPanel(
      "Découvrir ma Rente i",
      `
        <p>Vous connaissez désormais votre Rente npdt.</p>

        <p>Nous allons maintenant déterminer votre Rente i
        (intelligente), en tenant compte de vos objectifs
        de préservation du capital.</p>

        <p>Nous allons compléter uniquement les informations
        nécessaires à son calcul.</p>

        <p>Les hypothèses de rendement et d'inflation
        ne garantissent pas le résultat.</p>
      `,
      showNpdtResult,
      () => {
        rentStep = 0;
        showRentAssets();
      }
    );
  }

  function rentCategories() {
    return questions.filter(
      (q) => data.assets.some((a) => a.type === q.type)
    );
  }

  function showRentAssets() {
    const categories = rentCategories();

    if (rentStep >= categories.length) {
      showRentStrategy();
      return;
    }

    const item = categories[rentStep];

    const rows = data.assets.filter(
      (a) => a.type === item.type
    );

    const missing = rows.filter(missingAsset);

    showPanel(
      "Rente i — Compléter mes placements",
      `
        <p>Catégorie ${rentStep + 1} sur ${categories.length}</p>

                <div class="tutorial-block ${
          missing.length
            ? "tutorial-incomplete"
            : "tutorial-complete"
        }">
          <h3>${item.type}</h3>

          <p>
            ${missing.length} placement(s) à compléter
            sur ${rows.length}.
          </p>
        </div>

        <p>Vérifiez les informations suivantes :</p>

        <ul>
          <li>Le capital investi ou le coût investi.</li>
          <li>Le rendement annuel net estimé.</li>
          <li>La date réelle de valorisation.</li>
        </ul>

        <p>Pour les liquidités, le coût investi doit
        également être renseigné.</p>

        <p>Un rendement de 0 % est accepté
        s'il correspond à votre hypothèse.</p>

        <button id="editRentAssets">
          Ouvrir les placements existants
        </button>
      `,
      () => {
        if (rentStep > 0) {
          rentStep--;
          showRentAssets();
        } else {
          showRenteIIntro();
        }
      },
      () => {
        if (
          data.assets.some(
            (a) => a.type === item.type && missingAsset(a)
          )
        ) {
          alert(
            "Complétez les informations manquantes avant de continuer."
          );

          return;
        }

        rentStep++;
        showRentAssets();
      }
    );

    dialog.querySelector("#editRentAssets").onclick = () => {
      openPortfolio(
        item.type,
        showRentAssets,
        showRentAssets,
        "rentAssets"
      );
    };
  }

  function showRentStrategy() {
    showPanel(
      "Rente i — Ma stratégie",
      `
               <p>Nous allons maintenant compléter
        votre stratégie patrimoniale.</p>

        <p>Renseignez uniquement le champ
        <strong>Inflation annuelle actuelle (%)</strong>.</p>

        <p>Cette hypothèse permet de prendre en compte
        la perte de pouvoir d'achat dans la préservation
        de votre capital.</p>

        <p>Vous pourrez ensuite simuler librement
        une rente souhaitée dans le simulateur
        de future rente.</p>
      `,
      () => {
        if (!rentCategories().length) {
          showRenteIIntro();
          return;
        }

        rentStep = rentCategories().length - 1;
        showRentAssets();
      },
      openStrategy
    );
  }

    function openStrategy() {
    const panel =
      document.getElementById("strategyDialog");

    const inflation =
      document.getElementById("strategyInflation");

    inflation.value =
      data.strategy?.inflation ?? "";

    const close =
      document.getElementById("closeStrategy");

    const oldClose = close.onclick;
    const oldText = close.textContent;

    const consigne = document.createElement("p");

    consigne.textContent =
      "Renseignez le champ « Inflation annuelle actuelle (%) ». Cette hypothèse permet de tenir compte de la perte de pouvoir d'achat dans la préservation de votre capital.";

    panel.querySelector("h2").after(consigne);

    const actions = document.createElement("div");

    actions.className = "actions";

    const next = document.createElement("button");

    next.type = "button";
    next.textContent = "Continuer le tutoriel";

    actions.append(next);
    panel.append(actions);

    const inflationValid = () =>
      Number.isFinite(inflation.valueAsNumber) &&
      inflation.valueAsNumber > -100;

    const clearHighlight =
      globalThis.mpTutorialHighlight(
        panel,
        [[inflation, inflationValid]]
      );

    let destination = showRentStrategy;

    close.textContent = "Retour";

    close.onclick = () => {
      panel.close();
    };

    next.onclick = () => {
      if (!inflationValid()) {
        alert("Vérifiez l'inflation annuelle actuelle.");
        return;
      }

      data.strategy ??= {};

      data.strategy.inflation =
        inflation.valueAsNumber;

      data.strategy.wanted ??= 0;

      save();
      render();

      destination = showRentReserve;

      panel.close();
    };

    panel.addEventListener(
      "close",
      () => {
        clearHighlight();

        actions.remove();
        consigne.remove();

        close.onclick = oldClose;
        close.textContent = oldText;

        destination();
      },
      { once: true }
    );

    dialog.close();
    panel.showModal();
  }

  function showRentReserve() {
    const cfg = data.reserveGoals16 || {};

    showPanel(
      "Rente i — Matelas de sécurité",
      `
        <p>Vérifiez vos objectifs de liquidités.</p>

        <p>
          Réserve de sécurité :
          <strong>${eur(cfg.security ?? 20000)}</strong>
        </p>

        <p>
          Plaisir et projets :
          <strong>${eur(cfg.pleasure ?? 15000)}</strong>
        </p>

        <button id="editRentReserve">
          Modifier les objectifs
        </button>
      `,
      showRentStrategy,
      showRentResult
    );

    dialog.querySelector("#editRentReserve").onclick = () => {
      dialog.close();

      globalThis.mpOnboardingPhase = "rentReserve";

      globalThis.mpOnboardingBack = showRentReserve;

      globalThis.mpOnboardingContinue = showRentReserve;

      globalThis.mpOnboardingPortfolio.editReserve16();
    };
  }

  function showRentResult() {
    render();

    const source =
      globalThis.patrimoineHistory.view(data);

    const omitted =
      source.assets.length !== data.assets.length;

    const amount =
      !omitted &&
      data.assets.length &&
      !data.assets.some(missingAsset)
        ? globalThis.mpCalculateAdvisedRent()
        : null;

    const body = validNumber(amount)
      ? `
        <p>Votre Rente i estimée est de :</p>

        <h2>
          ${Math.floor(amount).toLocaleString("fr-FR")} €/mois
        </h2>

        <p>Cette estimation correspond à une projection
        sur 12 mois, selon vos hypothèses.</p>

        <p>Ce montant n'est pas garanti.</p>

        <p>Vous pouvez désormais accéder à votre tableau
        de bord et compléter librement les autres
        fonctionnalités de Mon Patrimoine.</p>
      `
      : `
        <p>Votre Rente i ne peut pas encore être calculée.</p>

        <p>
          ${
            omitted
              ? "La situation du jour exclut certains placements. Vérifiez leurs dates ou le mode de lecture du tableau de bord."
              : "Vérifiez les placements, leurs dates et les paramètres de stratégie."
          }
        </p>
      `;

    showPanel(
      "Ma Rente i",
      body,
      showRentReserve,
      () => dialog.close(),
      "Accéder au tableau de bord"
    );

    if (!validNumber(amount)) {
      const retry = document.createElement("button");

      retry.type = "button";
      retry.textContent = "Revoir mes placements";

      retry.onclick = () => {
        rentStep = 0;
        showRentAssets();
      };

      dialog.append(retry);
    }
  }

  // ==================================================
  // DÉMARRAGE DU TUTORIEL
  // ==================================================

  globalThis.mpStartOnboarding = () => {
    const objective =
      document.getElementById("objectiveDialog");

    if (objective.open || dialog.open) return;

    currentStep = 0;
    rentStep = 0;

    globalThis.mpOnboardingContinue = null;
    globalThis.mpOnboardingBack = null;
    globalThis.mpOnboardingPhase = null;

    const birthInput =
      document.getElementById("objectiveBirth");

    const lifeInput =
      document.getElementById("objectiveLifeAge");

    birthInput.value =
      data.lifeObjective.birth ?? "";

    lifeInput.value =
      data.lifeObjective.lifeAge ?? 101;

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "Continuer le tutoriel";

    const consigne = document.createElement("p");

    consigne.textContent =
      "Renseignez votre date de naissance et vérifiez votre âge estimé de fin de vie. Les autres informations sont facultatives.";

    objective.querySelector("h2").after(consigne);

    objective.querySelector(".actions").append(button);
        const clearHighlight = globalThis.mpTutorialHighlight(
      objective,
      [
        [
          birthInput,
          () =>
            validDate(birthInput.value) &&
            new Date(birthInput.value + "T00:00:00") <= new Date()
        ],
        [
          lifeInput,
          () => {
            const birth = new Date(
              birthInput.value + "T00:00:00"
            );

            const today = new Date();

            if (
              !Number.isFinite(birth.getTime()) ||
              birth > today
            ) return false;

            let age =
              today.getFullYear() - birth.getFullYear();

            if (
              today.getMonth() < birth.getMonth() ||
              (
                today.getMonth() === birth.getMonth() &&
                today.getDate() < birth.getDate()
              )
            ) age--;

            return (
              lifeInput.checkValidity() &&
              Number.isInteger(lifeInput.valueAsNumber) &&
              lifeInput.valueAsNumber > age
            );
          }
        ]
      ]
    );

    button.onclick = () => {
      const birth = new Date(
        birthInput.value + "T00:00:00"
      );

      const today = new Date();

      const lifeAge = lifeInput.valueAsNumber;

      if (
        !Number.isFinite(birth.getTime()) ||
        birth > today
      ) {
        alert("Renseignez votre date de naissance.");

        return;
      }

      let age =
        today.getFullYear() - birth.getFullYear();

      if (
        today.getMonth() < birth.getMonth() ||
        (
          today.getMonth() === birth.getMonth() &&
          today.getDate() < birth.getDate()
        )
      ) {
        age--;
      }

      if (
        !lifeInput.checkValidity() ||
        !Number.isInteger(lifeAge) ||
        lifeAge <= age
      ) {
        alert("Vérifiez votre âge estimé de fin de vie.");

        return;
      }

      data.lifeObjective.birth =
        birthInput.value;

      data.lifeObjective.lifeAge =
        lifeAge;

      save();
      render();

      objective.close();

      showQuestion();
    };

        objective.addEventListener(
      "close",
      () => {
        clearHighlight();
        button.remove();
        consigne.remove();
      },
      { once: true }
    );

    objective.showModal();
  };
})();