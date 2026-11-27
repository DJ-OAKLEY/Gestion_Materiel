// Page 2 : formulaire, tableau du parc en service et archives
import { $, HS, state, esc, fr, addYears, delBtn } from "./util.js";
import { all, marquesList, etatsList, parcRows } from "./db.js";

const LIGNES_PAR_PAGE = 10;
let MODELES = [];
let marqueActive = null;
let listeActive = "service";
let pageActive = 1;

document.addEventListener("click", e => {
  const onglet = e.target.closest("[data-parc-marque]");
  if (onglet) {
    marqueActive = Number(onglet.dataset.parcMarque);
    pageActive = 1;
    render();
  }

  const liste = e.target.closest("[data-parc-list]");
  if (liste) {
    listeActive = liste.dataset.parcList;
    pageActive = 1;
    render();
  }

  const page = e.target.closest("[data-parc-page]");
  if (page) {
    pageActive = Number(page.dataset.parcPage);
    render();
  }
});

export function fillModeles(choisi) {
  const marque = $("#marque").value, s = $("#modele");
  s.innerHTML = '<option value="">Choisir</option>';
  MODELES.filter(m => String(m.id_marque) === marque).forEach(m => s.add(new Option(m.modele, m.id_modele, false, m.id_modele === choisi)));
}

export function finGarantie() {
  const d = $("#achat")?.value, out = $("#fin"); if (!out) return;
  out.value = d ? (+$("#garantie").value === 0 ? "À vie" : fr(addYears(d, +$("#garantie").value))) : "";
}

export function render() {
  const rows = parcRows(), ma = marquesList(), et = etatsList(), today = new Date().toISOString().slice(0, 10);
  MODELES = all("SELECT * FROM modele ORDER BY modele COLLATE NOCASE");
  const e = rows.find(r => r.id_parc === state.editId) || {};
  const garantie = e.garantie ?? 1;

  if (!ma.some(m => m.id_marque === marqueActive)) marqueActive = ma[0]?.id_marque ?? null;

  const table = l => {
    const pages = Math.max(1, Math.ceil(l.length / LIGNES_PAR_PAGE));
    pageActive = Math.min(pageActive, pages);
    const debut = (pageActive - 1) * LIGNES_PAR_PAGE;
    const visibles = l.slice(debut, debut + LIGNES_PAR_PAGE);
    const pagination = pages > 1 ? `<nav class="pagination" aria-label="Pagination du tableau">
      <button type="button" class="ghost" data-parc-page="${pageActive - 1}"${pageActive === 1 ? " disabled" : ""} aria-label="Page précédente">Précédent</button>
      ${Array.from({ length: pages }, (_, i) => i + 1).map(n => `<button type="button" class="ghost page-number${n === pageActive ? " active" : ""}" data-parc-page="${n}"${n === pageActive ? ' aria-current="page"' : ""}>${n}</button>`).join("")}
      <button type="button" class="ghost" data-parc-page="${pageActive + 1}"${pageActive === pages ? " disabled" : ""} aria-label="Page suivante">Suivant</button>
    </nav>` : "";

    return `<div class="wrap"><table>
      <tr><th>Modèle</th><th>N° série</th><th>Date d'achat</th><th>Garantie</th><th>Fin de garantie</th><th>État</th><th></th></tr>
      ${visibles.map(r => `<tr><td>${esc(r.modele)}</td><td>${esc(r.n_serie)}</td><td>${fr(r.date_achat)}</td>
        <td>${r.garantie === 0 ? "À vie" : `${r.garantie} an${r.garantie > 1 ? "s" : ""}`}</td>
        <td${r.date_fin_garantie && r.date_fin_garantie < today ? ' class="exp" title="Garantie expirée"' : ""}>${r.garantie === 0 ? "À vie" : fr(r.date_fin_garantie)}</td>
        <td><span class="etat ${r.etat === "Neuf" ? "neuf" : r.etat === HS ? "hs" : ""}">${esc(r.etat)}</span></td>
        <td class="act"><button type="button" class="ghost" data-act="editParc" data-id="${r.id_parc}">Modifier</button>
          ${delBtn("delParc", r.id_parc, "Supprimer " + r.n_serie + " ?")}</td></tr>`).join("") || '<tr><td colspan="7" class="muted">Aucune ligne pour cette marque.</td></tr>'}
      </table></div>${pagination}`;
  };

  const actifs = rows.filter(r => r.etat !== HS), arch = rows.filter(r => r.etat === HS);
  const lignesVisibles = (listeActive === "archives" ? arch : actifs).filter(r => r.id_marque === marqueActive);
  const marqueNom = ma.find(m => m.id_marque === marqueActive)?.marque;
  const actifMarque = actifs.filter(r => r.id_marque === marqueActive).length;
  const archMarque = arch.filter(r => r.id_marque === marqueActive).length;

  $("#page").innerHTML = `
  <section class="card" id="formulaire"><h2>${e.id_parc ? "Modifier l'équipement" : "Ajouter un équipement"}</h2>
    <form class="form" data-act="saveParc"><input type="hidden" name="id_parc" value="${e.id_parc ?? ""}">
      <label>Marque<select id="marque" required><option value="">Choisir</option>${ma.map(m => `<option value="${m.id_marque}">${esc(m.marque)}</option>`).join("")}</select></label>
      <label>Modèle<select id="modele" name="id_modele" required><option value="">Choisir une marque</option></select></label>
      <label>N° série<input name="n_serie" value="${esc(e.n_serie)}" required></label>
      <label>Date d'achat<input type="date" id="achat" name="date_achat" value="${esc(e.date_achat)}" required></label>
      <label>Garantie<select id="garantie" name="garantie"><option value="1"${garantie === 1 ? " selected" : ""}>1 an</option><option value="2"${garantie === 2 ? " selected" : ""}>2 ans</option><option value="5"${garantie === 5 ? " selected" : ""}>5 ans</option><option value="10"${garantie === 10 ? " selected" : ""}>10 ans</option><option value="0"${garantie === 0 ? " selected" : ""}>À vie</option></select></label>
      <label>Fin de garantie<input id="fin" readonly tabindex="-1" size="10"></label>
      <label>État<select name="id_etat">${et.map(s => `<option value="${s.id_etat}"${e.id_etat === s.id_etat ? " selected" : ""}>${esc(s.etat)}</option>`).join("")}</select></label>
      <button>${e.id_parc ? "Enregistrer" : "Ajouter"}</button>
      ${e.id_parc ? '<button type="button" class="ghost" data-act="cancelEdit">Annuler</button>' : ""}</form></section>
  <section class="card">
    <h2>Équipements par marque</h2>
    ${ma.length ? `<div class="brand-tabs" role="tablist" aria-label="Marques du parc">${ma.map(m => `<button type="button" class="brand-tab${m.id_marque === marqueActive ? " active" : ""}" role="tab" aria-selected="${m.id_marque === marqueActive}" data-parc-marque="${m.id_marque}">${esc(m.marque)}</button>`).join("")}</div>
      <div class="parc-tabs" role="tablist" aria-label="Type d'équipement">
        <button type="button" class="parc-tab${listeActive === "service" ? " active" : ""}" role="tab" aria-selected="${listeActive === "service"}" data-parc-list="service">Parc en service (${actifMarque})</button>
        <button type="button" class="parc-tab${listeActive === "archives" ? " active" : ""}" role="tab" aria-selected="${listeActive === "archives"}" data-parc-list="archives">Archives : hors service (${archMarque})</button>
      </div>
      <h3 class="brand-title">${esc(marqueNom)} — ${listeActive === "archives" ? "archives" : "parc en service"}</h3>
      ${listeActive === "service" ? `<div class="tools"><button type="button" class="ghost" data-act="exportCsv">Exporter en CSV</button>
        <button type="button" class="ghost" data-act="exportXlsx">Exporter en Excel</button></div>` : ""}
      ${table(lignesVisibles)}` : '<p class="muted">Ajoutez d’abord une marque dans l’onglet Marques et modèles.</p>'}
  </section>`;

  if (e.id_parc) { $("#marque").value = e.id_marque; fillModeles(e.id_modele); $("#formulaire").scrollIntoView(); }
  finGarantie();
}
