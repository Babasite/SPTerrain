(() => {
  const d = document.createElement("dialog");
  d.id = "workspace18";
  document.body.append(d);

  const q = (x) => d.querySelector(x),
    E = esc;

  const state = (data.v18 ??= {});

  function show(title, body) {
    d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close18">Fermer</button></div>${body}`;
    q("#close18").onclick = () => d.close();
    if (!d.open) d.showModal();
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

  function download(name, blob) {
    const u = URL.createObjectURL(blob),
      a = document.createElement("a");

    a.href = u;
    a.download = name;
    a.click();

    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }

  function dossier() {
    const ui = globalThis.mpSection?.(null, "close18");
    const root = ui?.root || d;
    const display = ui?.show || show;

    function startTutorial() {
      if (typeof globalThis.mpStartOnboarding !== "function") {
        alert("Le tutoriel est indisponible.");
        return;
      }

      const parentDialog = root.closest("dialog");

      if (parentDialog?.open) {
        parentDialog.close();
      }

      globalThis.mpStartOnboarding();
    }
    function resetDossier() {
      if (demoMode) return;

      display(
        "Réinitialiser mon dossier",
        `<h3>Attention : effacement des données</h3>

         <p>La réinitialisation supprimera toutes les données
         de votre dossier personnel enregistrées dans ce navigateur.</p>

         <p>Nous vous recommandons de sauvegarder votre dossier
         avant de poursuivre.</p>

         <p>Vos fichiers de sauvegarde déjà téléchargés
         ne seront pas supprimés.</p>

         <button id="saveBeforeReset">
           Sauvegarder mon dossier
         </button>

         <button id="confirmReset" class="danger-button">
           Réinitialiser définitivement
         </button>

         <button id="cancelReset">Annuler</button>

         <p id="resetStatus" role="status"></p>`
      );

      root.querySelector("#cancelReset").onclick = accueil;

            root.querySelector("#saveBeforeReset").onclick = () => {

        const pseudo =
          (data.pseudo || "")
            .trim()
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
          || "SansPseudo";

        const date =
          new Date().toLocaleDateString("sv-SE");

        download(
          `MonPatrimoine_${pseudo}_${date}.json`,
          new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json" }
          )
        );

      };

      root.querySelector("#confirmReset").onclick = () => {
        if (!confirm(
          "Voulez-vous vraiment effacer toutes les données " +
          "de votre dossier personnel ?"
        )) return;

        try {
          sessionStorage.setItem(
            "mon-patrimoine-demo-mode", "0"
          );

          sessionStorage.setItem(
            "mon-patrimoine-onboarding", "1"
          );

          localStorage.removeItem("mon-patrimoine-v7");

          location.reload();
        } catch {
          root.querySelector("#resetStatus").textContent =
            "La réinitialisation n'a pas pu être terminée.";
        }
      };
    }
    function accueil() {
      const pseudo = (data.pseudo || "").trim();

      display(
        "Mon dossier personnalisé",
              pseudo
          ? `
            <p class="dossier-active">
              <span class="dossier-active-dot"></span>
              Dossier actif : <strong>${E(pseudo)}</strong>
            </p>

            ${!demoMode
  ? `
    <button id="editPseudo">
      Modifier mon pseudo
    </button>
  `
  : ""}

                        ${demoMode
              ? `
                <button id="createPseudo">
                  Créer mon dossier
                </button>
              `
              : `
                <button id="startTutorial">
                  Lancer le tutoriel
                </button>
              `}

            ${!demoMode
              ? `
                <details class="dossier-options dossier-reset">

                  <summary>Réinitialisation du dossier</summary>

                  <p>
                    Cette opération effacera les données
                    enregistrées dans ce navigateur.
                  </p>

                  <button id="resetDossier"
                    class="danger-button">
                    Réinitialiser mon dossier
                  </button>

                </details>
              `
              : ""}
          `
          : `
            <p>Aucun dossier personnalisé créé.</p>

            <button id="createPseudo">
              Créer mon dossier
            </button>
          `,  
      );

            const pseudoButton =
        root.querySelector("#editPseudo, #createPseudo");

      if (pseudoButton) {
        pseudoButton.onclick = () => {
          if (demoMode) {
            sessionStorage.setItem(
              "mon-patrimoine-demo-mode", "0"
            );

            sessionStorage.setItem(
              "mon-patrimoine-create-dossier", "1"
            );

            location.reload();
            return;
          }

          formulaire();
        };
      }

      const tutorialButton = root.querySelector("#startTutorial");

      if (tutorialButton) {
        tutorialButton.onclick = startTutorial;
      }
                 const resetButton = root.querySelector("#resetDossier");

      if (resetButton) {
        resetButton.onclick = resetDossier;
      }

      root.dispatchEvent(
        new CustomEvent("mp:dossier-updated", {
          bubbles: true
        })
      );
    }

    function formulaire() {
      display(
        "Mon dossier personnalisé",
        `<p>Personnalisez votre dossier en choisissant un pseudo.
        Il sera utilisé pour nommer vos fichiers de sauvegarde.</p>

        <form id="pseudoForm">
          <label>Pseudo
            <input name="pseudo" type="text" maxlength="50"
              required value="${E(data.pseudo ?? "")}">
          </label>

          <button type="submit">Enregistrer</button>
          <button type="button" id="cancelPseudo">Annuler</button>
        </form>

        <p id="pseudoStatus" role="status"></p>`,
      );
            if (!demoMode && !(data.pseudo || "").trim()) {
        const pseudoForm =
          root.querySelector("#pseudoForm");

        const pseudoInput =
          pseudoForm.elements.pseudo;

        const pseudoValid = () =>
          pseudoInput.value.trim().length > 0 &&
          pseudoInput.value.trim().length <= 50;

        globalThis.mpTutorialHighlight?.(
          pseudoForm,
          [[pseudoInput, pseudoValid]],
          [[pseudoForm, pseudoValid]]
        );
      }

      root.querySelector("#cancelPseudo").onclick = accueil;

      root.querySelector("#pseudoForm").onsubmit = (e) => {
        e.preventDefault();

        const pseudo = e.target.elements.pseudo.value.trim();

        if (!pseudo) return;

        const previous = data.pseudo;
        const firstCreation = !(previous || "").trim();

        data.pseudo = pseudo;

        try {
          localStorage.setItem(key, JSON.stringify(data));
        } catch {
          data.pseudo = previous;

          root.querySelector("#pseudoStatus").textContent =
            "Enregistrement impossible.";

          return;
        }

        accueil();

        if (firstCreation && !demoMode) {
          startTutorial();
        }
      };
    }

    if (
      sessionStorage.getItem("mon-patrimoine-create-dossier") === "1"
    ) {
      sessionStorage.removeItem("mon-patrimoine-create-dossier");
      formulaire();
    } else {
      accueil();
    }
  }

  function backup() {
    const ui = globalThis.mpSection?.(null, "close18");
    const d = ui?.root || document.getElementById("workspace18");
    const q = (x) => d.querySelector(x);

    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close18">Fermer</button></div>${body}`;
        q("#close18").onclick = () => d.close();
        if (!d.open) d.showModal();
      });

    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });

    show(
      "Sauvegarde chiffrée",
      `<p>Le mot de passe ne sera pas enregistré. Sans lui, la sauvegarde ne pourra pas être restaurée.</p>
      <label>Mot de passe
        <input id="pw18" type="password" autocomplete="new-password">
      </label>
      <button id="encrypt18">Exporter la sauvegarde chiffrée</button>
      <label>Restaurer un fichier chiffré
        <input id="file18" type="file" accept=".json">
      </label>
      <button id="decrypt18">Restaurer</button>
      <p id="status18" role="status"></p>`,
    );

    const status = (t) => (q("#status18").textContent = t);

    const run = async (fn) => {
      try {
        if (!globalThis.crypto?.subtle)
          throw Error("Chiffrement indisponible dans ce navigateur.");

        await fn();
      } catch (e) {
        status(e.message || "Opération impossible");
      }
    };

    q("#encrypt18").onclick = () =>
      run(async () => {
        const obj = await mpBackup23.encrypt(data, q("#pw18").value);

        const pseudo =
          (data.pseudo || "")
            .trim()
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_") || "SansPseudo";

        const date = new Date().toLocaleDateString("sv-SE");

        download(
          `MonPatrimoine_${pseudo}_${date}_chiffre.json`,
          new Blob([JSON.stringify(obj)], {
            type: "application/json",
          }),
        );

        status("Fichier exporté.");
        q("#pw18").value = "";
      });

    q("#decrypt18").onclick = () =>
      run(async () => {
        const f = q("#file18").files[0];

        if (!f) throw Error("Choisir un fichier.");

        const obj = await mpBackup23.decrypt(
          JSON.parse(await f.text()),
          q("#pw18").value,
        );

        if (
          !confirm(
            "Remplacer les données actuelles ? Conserver auparavant une sauvegarde.",
          )
        )
          return;

        mpBackup23.restore(localStorage, key, obj);
        location.reload();
      });
  }

  function documents() {
    const ui = globalThis.mpSection?.(null, "close18");
    const d = ui?.root || document.getElementById("workspace18");
    const q = (x) => d.querySelector(x);

    const show =
      ui?.show ||
      ((title, body) => {
        d.innerHTML = `<div class="v14head"><h2>${title}</h2><button id="close18">Fermer</button></div>${body}`;
        q("#close18").onclick = () => d.close();
        if (!d.open) d.showModal();
      });

    const bind = (fn) =>
      (q("form").onsubmit = (e) => {
        e.preventDefault();
        fn(Object.fromEntries(new FormData(e.target)));
      });

    const list = (state.documents ??= []);

    show(
      "Documents locaux",
      `<p>Les fichiers joints sont inclus dans les sauvegardes. Taille maximale : 500 Ko par fichier, dans la limite du stockage du navigateur.</p>

      <form>
        <label>Document
          <input type="file" required>
        </label>
        <label>Établissement ou placement
          <input name="owner">
        </label>
        <button>Ajouter</button>
      </form>

      <div class="v14grid">
        ${list
          .map(
            (x, i) => `
              <article>
                <h3>${E(x.name)}</h3>
                <p>${E(x.owner)}</p>
                <button data-get="${i}">Télécharger</button>
                <button data-del="${i}">Supprimer</button>
              </article>`,
          )
          .join("")}
      </div>`,
    );

    q("form").onsubmit = async (e) => {
      e.preventDefault();

      const f = q("input[type=file]").files[0];

      if (!f || f.size > 500000)
        return alert("Fichier trop volumineux.");

      const content = await new Promise((resolve, reject) => {
        const r = new FileReader();

        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(f);
      });

      list.push({
        name: f.name,
        owner: q("[name=owner]").value,
        content,
      });

      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        list.pop();
        return alert("Stockage insuffisant.");
      }

      globalThis.mpWithSection(ui?.root, documents);
    };

    d.querySelectorAll("[data-get]").forEach(
      (b) =>
        (b.onclick = () => {
          const x = list[+b.dataset.get],
            a = document.createElement("a");

          try {
            mpBackup23.validate({
              assets: [],
              history: [],
              income: [],
              tasks: [],
              v18: { documents: [x] },
            });

            const raw = atob(x.content.split(",")[1]);

            download(
              x.name,
              new Blob([Uint8Array.from(raw, (c) => c.charCodeAt(0))], {
                type: "application/octet-stream",
              }),
            );
          } catch (e) {
            alert(e.message);
          }
        }),
    );

    d.querySelectorAll("[data-del]").forEach(
      (b) =>
        (b.onclick = () => {
          if (confirm("Supprimer ce document ?")) {
            const i = +b.dataset.del,
              removed = list.splice(i, 1)[0];

            try {
              localStorage.setItem(key, JSON.stringify(data));
            } catch {
              list.splice(i, 0, removed);
              return alert("Suppression non enregistrée.");
            }

            globalThis.mpWithSection(ui?.root, documents);
          }
        }),
    );
  }

  nav("Mon dossier personnalisé", dossier);
  nav("Sauvegarde chiffrée", backup);
  nav("Documents locaux", documents);
})();