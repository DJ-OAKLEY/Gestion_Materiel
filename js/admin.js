// Page 3 : états, corrections de noms, sauvegarde et import
import { $, HS, esc, delBtn, renom } from "./util.js";
import { marquesList, modelesList, etatsList } from "./db.js";

export function render() {
  const ma = marquesList(), mo = modelesList(), et = etatsList();
  $("#page").innerHTML = `
  <p class="muted">Les ajouts et suppressions se font dans « Marques et modèles » et « Parc ». Ici : corriger les noms, gérer les états, sauvegarder la base.</p>
  <section class="card"><h2>États</h2>
    <form class="form" data-act="addEtat"><label>Nouvel état<input name="nom" required></label><button>Ajouter l'état</button></form>
    <div class="wrap"><table>${et.map(s => s.etat === HS
      ? `<tr><td>${esc(s.etat)} <span class="muted">(archivage automatique)</span></td><td></td></tr>`
      : `<tr><td>${renom("renEtat", s.id_etat, s.etat)}</td><td class="act">${delBtn("delEtat", s.id_etat, "Supprimer cet état ?")}</td></tr>`).join("")}</table></div></section>
  <div class="cols">
    <section class="card"><h2>Corriger une marque</h2><div class="wrap"><table>${ma.map(m => `<tr><td>${renom("renMarque", m.id_marque, m.marque)}</td></tr>`).join("") || '<tr><td class="muted">Aucune marque.</td></tr>'}</table></div></section>
    <section class="card"><h2>Corriger un modèle</h2><div class="wrap"><table>${mo.map(m => `<tr><td class="muted">${esc(m.marque)}</td><td>${renom("renModele", m.id_modele, m.modele)}</td></tr>`).join("") || '<tr><td class="muted">Aucun modèle.</td></tr>'}</table></div></section>
  </div>
  <section class="card"><h2>Sauvegarde et partage</h2>
    <p class="muted">Les données sont conservées dans ce navigateur, sur cet ordinateur. Pour les sauvegarder ou les transmettre à un autre poste, téléchargez la base puis importez-la sur l'autre poste (l'import remplace les données du poste).</p>
    <div class="tools"><button type="button" data-act="sauvegarde">Télécharger la base (.db)</button>
      <label class="btn ghost" style="flex-direction:row">Importer une base (.db)<input type="file" id="import" accept=".db,.sqlite" hidden></label></div></section>`;
}
