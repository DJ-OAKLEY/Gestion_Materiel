// Page 1 : affichage des marques et des modèles
import { $, esc, delBtn } from "./util.js";
import { marquesList, modelesList } from "./db.js";

export function render() {
  const ma = marquesList(), mo = modelesList();
  $("#page").innerHTML = `<div class="cols">
  <section class="card"><h2>Marques</h2>
    <form class="form" data-act="addMarque"><label>Nouvelle marque<input name="marque" required></label><button>Ajouter la marque</button></form>
    <div class="wrap"><table>${ma.map(m => `<tr><td>${esc(m.marque)}</td><td class="act">${delBtn("delMarque", m.id_marque, "Supprimer la marque " + m.marque + " ?")}</td></tr>`).join("")
      || '<tr><td class="muted">Aucune marque. Saisissez la première ci-dessus.</td></tr>'}</table></div></section>
  <section class="card"><h2>Modèles</h2>
    <form class="form" data-act="addModele">
      <label>Marque<select name="id_marque" required><option value="">Choisir</option>${ma.map(m => `<option value="${m.id_marque}">${esc(m.marque)}</option>`).join("")}</select></label>
      <label>Nouveau modèle<input name="modele" required></label><button>Ajouter le modèle</button></form>
    <div class="wrap"><table><tr><th>Marque</th><th>Modèle</th><th></th></tr>${mo.map(m => `<tr><td>${esc(m.marque)}</td><td>${esc(m.modele)}</td><td class="act">${delBtn("delModele", m.id_modele, "Supprimer le modèle " + m.modele + " ?")}</td></tr>`).join("")
      || '<tr><td colspan="3" class="muted">Aucun modèle. Ajoutez une marque, puis son premier modèle.</td></tr>'}</table></div></section></div>`;
}
