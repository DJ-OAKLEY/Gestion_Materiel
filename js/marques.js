// Page 1 : affichage des marques et des modèles
import { $, esc, delBtn } from "./util.js";
import { marquesList, modelesList } from "./db.js";

let marqueActive = null;

document.addEventListener("click", e => {
  const onglet = e.target.closest("[data-marque-tab]");
  if (!onglet) return;
  marqueActive = Number(onglet.dataset.marqueTab);
  render();
});

export function render() {
  const ma = marquesList(), mo = modelesList();
  if (!ma.some(m => m.id_marque === marqueActive)) marqueActive = ma[0]?.id_marque ?? null;
  const modelesMarque = mo.filter(m => m.id_marque === marqueActive);
  const nomMarqueActive = ma.find(m => m.id_marque === marqueActive)?.marque;

  $("#page").innerHTML = `<div class="cols">
  <section class="card"><h2>Marques</h2>
    <form class="form" data-act="addMarque"><label>Nouvelle marque<input name="marque" required></label><button>Ajouter la marque</button></form>
    <div class="wrap"><table>${ma.map(m => `<tr><td>${esc(m.marque)}</td><td class="act">${delBtn("delMarque", m.id_marque, "Supprimer la marque " + m.marque + " ?")}</td></tr>`).join("")
      || '<tr><td class="muted">Aucune marque. Saisissez la première ci-dessus.</td></tr>'}</table></div></section>
  <section class="card"><h2>Modèles</h2>
    <form class="form" data-act="addModele">
      <label>Marque<select name="id_marque" required><option value="">Choisir</option>${ma.map(m => `<option value="${m.id_marque}"${m.id_marque === marqueActive ? " selected" : ""}>${esc(m.marque)}</option>`).join("")}</select></label>
      <label>Nouveau modèle<input name="modele" required></label><button>Ajouter le modèle</button></form>
    ${ma.length ? `<div class="brand-tabs" role="tablist" aria-label="Modèles par marque">${ma.map(m => `<button type="button" class="brand-tab${m.id_marque === marqueActive ? " active" : ""}" role="tab" aria-selected="${m.id_marque === marqueActive}" aria-controls="modeles-marque" data-marque-tab="${m.id_marque}">${esc(m.marque)}</button>`).join("")}</div>
    <h3 class="brand-title" id="modeles-marque">${esc(nomMarqueActive)} — modèles</h3>
    <div class="wrap"><table><tr><th>Modèle</th><th></th></tr>${modelesMarque.map(m => `<tr><td>${esc(m.modele)}</td><td class="act">${delBtn("delModele", m.id_modele, "Supprimer le modèle " + m.modele + " ?")}</td></tr>`).join("")
      || '<tr><td colspan="2" class="muted">Aucun modèle pour cette marque.</td></tr>'}</table></div>`
      : '<p class="muted">Ajoutez d’abord une marque pour pouvoir créer ses modèles.</p>'}</section></div>`;
}
